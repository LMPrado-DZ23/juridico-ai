"""Cofre local para credenciais da Edição Local.

O adaptador usa somente a API nativa Windows Credential Manager por ``ctypes``;
nenhum segredo é escrito em arquivo, banco, log ou no repositório.  A fábrica
retorna uma implementação indisponível fora do Windows, em vez de cair para um
armazenamento menos seguro.

Esta fatia fornece apenas a fronteira de infraestrutura.  Ela não valida uma
chave de provedor, não chama modelos e não cria rota ou persistência de domínio.
"""

from __future__ import annotations

import ctypes
import platform
from ctypes import wintypes
from typing import Protocol

from .ai_credentials import CredentialReference


class VaultError(RuntimeError):
    """Erro redigido de acesso ao cofre, sem dados sensíveis."""


class VaultUnavailableError(VaultError):
    """O cofre seguro não está disponível nesta plataforma."""


class VaultOperationError(VaultError):
    """A operação nativa falhou sem expor a causa ou o segredo."""


class SecretVault(Protocol):
    """Contrato mínimo para guardar a chave fora do domínio e da interface."""

    def put(self, reference: CredentialReference, secret: bytes) -> None:
        """Cria ou substitui uma credencial no escopo da referência."""

    def get(self, reference: CredentialReference) -> bytes:
        """Recupera a credencial exclusivamente para a camada autorizada."""

    def delete(self, reference: CredentialReference) -> None:
        """Remove a credencial; a remoção inexistente é idempotente."""


class UnavailableSecretVault:
    """Implementação fail-closed para plataformas sem o cofre do Windows."""

    def _unavailable(self) -> None:
        raise VaultUnavailableError("cofre seguro do Windows indisponível nesta plataforma")

    def put(self, reference: CredentialReference, secret: bytes) -> None:
        del reference, secret
        self._unavailable()

    def get(self, reference: CredentialReference) -> bytes:
        del reference
        self._unavailable()

    def delete(self, reference: CredentialReference) -> None:
        del reference
        self._unavailable()


_CRED_TYPE_GENERIC = 1
_CRED_PERSIST_LOCAL = 2
_ERROR_NOT_FOUND = 1168
_MAX_CREDENTIAL_BLOB_SIZE = 5 * 512


class _CredentialW(ctypes.Structure):
    _fields_ = [
        ("Flags", wintypes.DWORD),
        ("Type", wintypes.DWORD),
        ("TargetName", wintypes.LPWSTR),
        ("Comment", wintypes.LPWSTR),
        ("LastWritten", wintypes.FILETIME),
        ("CredentialBlobSize", wintypes.DWORD),
        ("CredentialBlob", ctypes.POINTER(ctypes.c_ubyte)),
        ("Persist", wintypes.DWORD),
        ("AttributeCount", wintypes.DWORD),
        ("Attributes", ctypes.c_void_p),
        ("TargetAlias", wintypes.LPWSTR),
        ("UserName", wintypes.LPWSTR),
    ]


_CredentialPointer = ctypes.POINTER(_CredentialW)


class _WindowsCredentialApi:
    """Pequeno binding tipado da Credential Manager, carregado só no Windows."""

    def __init__(self) -> None:
        if platform.system() != "Windows":
            raise VaultUnavailableError("cofre seguro do Windows indisponível nesta plataforma")

        library = ctypes.WinDLL("Advapi32.dll", use_last_error=True)
        self._write = library.CredWriteW
        self._write.argtypes = [ctypes.POINTER(_CredentialW), wintypes.DWORD]
        self._write.restype = wintypes.BOOL

        self._read = library.CredReadW
        self._read.argtypes = [
            wintypes.LPCWSTR,
            wintypes.DWORD,
            wintypes.DWORD,
            ctypes.POINTER(_CredentialPointer),
        ]
        self._read.restype = wintypes.BOOL

        self._delete = library.CredDeleteW
        self._delete.argtypes = [wintypes.LPCWSTR, wintypes.DWORD, wintypes.DWORD]
        self._delete.restype = wintypes.BOOL

        self._free = library.CredFree
        self._free.argtypes = [ctypes.c_void_p]
        self._free.restype = None

    def write(self, target: str, secret: bytes) -> None:
        blob = ctypes.create_string_buffer(secret)
        credential = _CredentialW(
            Type=_CRED_TYPE_GENERIC,
            TargetName=target,
            CredentialBlobSize=len(secret),
            CredentialBlob=ctypes.cast(blob, ctypes.POINTER(ctypes.c_ubyte)),
            Persist=_CRED_PERSIST_LOCAL,
            UserName="DZ23 Jurídico.IA",
        )
        if not self._write(ctypes.byref(credential), 0):
            raise OSError(ctypes.get_last_error())

    def read(self, target: str) -> bytes:
        pointer = _CredentialPointer()
        if not self._read(target, _CRED_TYPE_GENERIC, 0, ctypes.byref(pointer)):
            raise OSError(ctypes.get_last_error())
        try:
            credential = pointer.contents
            if credential.CredentialBlobSize == 0 or not credential.CredentialBlob:
                raise ValueError("cofre retornou credencial vazia")
            return ctypes.string_at(credential.CredentialBlob, credential.CredentialBlobSize)
        finally:
            self._free(pointer)

    def delete(self, target: str) -> None:
        if not self._delete(target, _CRED_TYPE_GENERIC, 0):
            error = ctypes.get_last_error()
            if error != _ERROR_NOT_FOUND:
                raise OSError(error)


def _validate_secret(secret: bytes) -> bytes:
    if isinstance(secret, bytearray):
        secret = bytes(secret)
    if not isinstance(secret, bytes) or not secret:
        raise VaultOperationError("segredo inválido para o cofre")
    if len(secret) > _MAX_CREDENTIAL_BLOB_SIZE:
        raise VaultOperationError("segredo excede o limite do cofre")
    return secret


class WindowsCredentialVault:
    """Cofre por usuário do Windows Credential Manager, sem fallback em arquivo."""

    def __init__(self, *, api: _WindowsCredentialApi | None = None) -> None:
        if platform.system() != "Windows":
            raise VaultUnavailableError("cofre seguro do Windows indisponível nesta plataforma")
        self._api = api or _WindowsCredentialApi()

    @staticmethod
    def _target(reference: CredentialReference) -> str:
        return reference.vault_ref

    def put(self, reference: CredentialReference, secret: bytes) -> None:
        value = _validate_secret(secret)
        try:
            self._api.write(self._target(reference), value)
        except VaultError:
            raise
        except Exception:
            raise VaultOperationError("não foi possível guardar a credencial no cofre") from None

    def get(self, reference: CredentialReference) -> bytes:
        try:
            value = self._api.read(self._target(reference))
            return _validate_secret(value)
        except VaultError:
            raise
        except Exception:
            raise VaultOperationError("não foi possível ler a credencial do cofre") from None

    def delete(self, reference: CredentialReference) -> None:
        try:
            self._api.delete(self._target(reference))
        except VaultError:
            raise
        except Exception:
            raise VaultOperationError("não foi possível apagar a credencial do cofre") from None


def create_secret_vault() -> SecretVault:
    """Seleciona o cofre seguro da plataforma, sem fallback inseguro."""

    if platform.system() != "Windows":
        return UnavailableSecretVault()
    return WindowsCredentialVault()
