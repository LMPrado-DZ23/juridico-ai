import test from "node:test";
import assert from "node:assert/strict";
import {
  NotificationIdSchema,
  NotificationPageSchema,
  NotificationReadSchema,
} from "../src/notification-inbox.ts";

test("avisos aceitam somente o contrato público", () => {
  const scope = { userId: "usuario", companyId: "empresa" };
  const item = {
    id: "aviso-1",
    title: "Atualização",
    description: "Aviso sintético",
    createdAt: "2026-12-25T12:00:00Z",
    read: false,
  };
  assert.equal(NotificationPageSchema.safeParse({ ...scope, items: [item], next: "cursor-2" }).success, true);
  assert.equal(NotificationPageSchema.safeParse({ ...scope, items: [{ ...item, token: "indevido" }] }).success, false);
  assert.equal(NotificationPageSchema.safeParse({ ...scope, items: [{ ...item, createdAt: "inválida" }] }).success, false);
});

test("rejeita identificadores de caminho e confirmação de leitura inválida", () => {
  for (const id of ["../outro", "a/b", "%2e%2e", ""]) {
    assert.equal(NotificationIdSchema.safeParse(id).success, false);
  }
  assert.equal(NotificationReadSchema.safeParse({ userId: "usuario", companyId: "empresa", id: "aviso-1", read: false }).success, false);
  assert.equal(NotificationReadSchema.safeParse({ userId: "usuario", companyId: "empresa", id: "aviso-1", read: true }).success, true);
});
