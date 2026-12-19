import { useCallback, useEffect, useState } from "react";
import { useCreateClient } from "../hooks/use-crm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ClientFormData, Client } from "../types";
import { useUpdateClient } from "../hooks/use-crm";
import { useViaCep, useCnpj } from "@/hooks/external/use-external-api";
import { Loader2, Building2, Search } from "lucide-react";
import { toast } from "sonner";

interface ClientFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client?: Client;
}

const EMPTY_ADDRESS: ClientFormData["address"] = {
  street: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
  zip: "",
};

function normalizeAddress(value: Client["address"]): ClientFormData["address"] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { ...EMPTY_ADDRESS };
  const address = value as Record<string, unknown>;
  return {
    street: typeof address.street === "string" ? address.street : "",
    number: typeof address.number === "string" ? address.number : "",
    complement: typeof address.complement === "string" ? address.complement : "",
    neighborhood: typeof address.neighborhood === "string" ? address.neighborhood : "",
    city: typeof address.city === "string" ? address.city : "",
    state: typeof address.state === "string" ? address.state : "",
    zip: typeof address.zip === "string" ? address.zip : "",
  };
}

export function ClientFormDialog({ open, onOpenChange, client }: ClientFormDialogProps) {
  const createClient = useCreateClient();
  const updateClient = useUpdateClient();
  const [type, setType] = useState<"individual" | "company">("individual");
  const [formData, setFormData] = useState<Partial<ClientFormData>>({});

  const { data: cepData, isFetching: isFetchingCep } = useViaCep(formData.address?.zip || "");
  const { data: cnpjData, isFetching: isFetchingCnpj } = useCnpj(formData.cnpj || "");

  useEffect(() => {
    if (cepData) {
      setFormData((prev) => ({
        ...prev,
        address: {
          ...prev.address!,
          street: cepData.logradouro || prev.address?.street || "",
          neighborhood: cepData.bairro || prev.address?.neighborhood || "",
          city: cepData.localidade || prev.address?.city || "",
          state: cepData.uf || prev.address?.state || "",
        },
      }));
      toast.success("Endereço preenchido automaticamente");
    }
  }, [cepData]);

  useEffect(() => {
    if (cnpjData && type === "company") {
      setFormData((prev) => ({
        ...prev,
        name: cnpjData.razao_social || cnpjData.nome || prev.name,
        trade_name: cnpjData.nome_fantasia || cnpjData.fantasia || prev.trade_name,
        email: cnpjData.email || prev.email,
        phone: cnpjData.telefone || prev.phone,
        address: {
          ...prev.address!,
          street: cnpjData.logradouro || prev.address?.street || "",
          number: cnpjData.numero || prev.address?.number || "",
          neighborhood: cnpjData.bairro || prev.address?.neighborhood || "",
          city: cnpjData.municipio || prev.address?.city || "",
          state: cnpjData.uf || prev.address?.state || "",
          zip: cnpjData.cep?.replace(/\D/g, "") || prev.address?.zip || "",
        },
      }));
      toast.success("Dados da empresa preenchidos automaticamente");
    }
  }, [cnpjData, type]);

  const resetForm = useCallback(() => {
    if (client) {
      setType(client.legal_entity?.type === "company" ? "company" : "individual");
      setFormData({
        name: client.name,
        email: client.email || "",
        phone: client.phone || "",
        phone_celular: client.phone_celular || "",
        phone_whatsapp: client.phone_whatsapp || "",
        status: client.status || "active",
        category: client.category || "Lead",
        type: client.legal_entity?.type === "company" ? "company" : "individual",
        cpf: client.legal_entity?.cpf || "",
        rg: client.legal_entity?.rg || "",
        cnpj: client.legal_entity?.cnpj || "",
        trade_name: client.legal_entity?.trade_name || "",
        responsible_name: client.legal_entity?.responsible_name || "",
        address: normalizeAddress(client.address),
      });
    } else {
      setType("individual");
      setFormData({
        type: "individual",
        status: "active",
        category: "Lead",
        address: {
          street: "",
          number: "",
          complement: "",
          neighborhood: "",
          city: "",
          state: "",
          zip: "",
        },
      });
    }
  }, [client]);

  useEffect(() => {
    if (open) {
      resetForm();
    }
  }, [open, resetForm]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name?.trim()) {
      toast.error("Campo obrigatório", {
        description: "Informe o nome ou razão social do cliente",
      });
      return;
    }

    if (client) {
      await updateClient.mutateAsync({ id: client.id, data: formData });
    } else {
      await createClient.mutateAsync(formData as ClientFormData);
    }
    onOpenChange(false);
  };

  const updateField = <K extends keyof ClientFormData>(field: K, value: ClientFormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const updateAddress = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      address: { ...prev.address!, [field]: value },
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Novo Cliente</DialogTitle>
          <DialogDescription>
            Preencha os dados abaixo para cadastrar um novo cliente no sistema.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Tipo de Pessoa</Label>
              <Select
                value={type}
                onValueChange={(val: "individual" | "company") => {
                  setType(val);
                  updateField("type", val);
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="individual">Pessoa Física (PF)</SelectItem>
                  <SelectItem value="company">Pessoa Jurídica (PJ)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Nome / Razão Social</Label>
              <Input
                required
                value={formData.name || ""}
                onChange={(e) => updateField("name", e.target.value)}
              />
            </div>
          </div>

          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">Dados Básicos</TabsTrigger>
              <TabsTrigger value="contact">Contatos</TabsTrigger>
              <TabsTrigger value="address">Endereço</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 pt-4">
              {type === "individual" ? (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>CPF</Label>
                    <Input
                      value={formData.cpf || ""}
                      onChange={(e) => updateField("cpf", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>RG</Label>
                    <Input
                      value={formData.rg || ""}
                      onChange={(e) => updateField("rg", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Data de Nascimento</Label>
                    <Input
                      type="date"
                      value={formData.birth_date || ""}
                      onChange={(e) => updateField("birth_date", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Estado Civil</Label>
                    <Input
                      value={formData.marital_status || ""}
                      onChange={(e) => updateField("marital_status", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Profissão</Label>
                    <Input
                      value={formData.occupation || ""}
                      onChange={(e) => updateField("occupation", e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 text-primary font-bold">
                      <Building2 className="h-4 w-4" />
                      CNPJ {isFetchingCnpj && <Loader2 className="h-3 w-3 animate-spin" />}
                    </Label>
                    <Input
                      placeholder="00.000.000/0000-00"
                      className="rounded-xl border-primary/20 bg-primary/5 focus-visible:ring-primary shadow-inner"
                      value={formData.cnpj || ""}
                      onChange={(e) => updateField("cnpj", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Inscrição Estadual</Label>
                    <Input
                      value={formData.state_registration || ""}
                      onChange={(e) => updateField("state_registration", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Nome Fantasia</Label>
                    <Input
                      value={formData.trade_name || ""}
                      onChange={(e) => updateField("trade_name", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Responsável</Label>
                    <Input
                      value={formData.responsible_name || ""}
                      onChange={(e) => updateField("responsible_name", e.target.value)}
                    />
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="contact" className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                  <Label>E-mail</Label>
                  <Input
                    type="email"
                    value={formData.email || ""}
                    onChange={(e) => updateField("email", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Telefone Fixo</Label>
                  <Input
                    value={formData.phone || ""}
                    onChange={(e) => updateField("phone", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Celular</Label>
                  <Input
                    value={formData.phone_celular || ""}
                    onChange={(e) => updateField("phone_celular", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>WhatsApp</Label>
                  <Input
                    value={formData.phone_whatsapp || ""}
                    onChange={(e) => updateField("phone_whatsapp", e.target.value)}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="address" className="space-y-4 pt-4">
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2 col-span-3">
                  <Label>Rua / Logradouro</Label>
                  <Input
                    value={formData.address?.street || ""}
                    onChange={(e) => updateAddress("street", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Número</Label>
                  <Input
                    value={formData.address?.number || ""}
                    onChange={(e) => updateAddress("number", e.target.value)}
                  />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Bairro</Label>
                  <Input
                    value={formData.address?.neighborhood || ""}
                    onChange={(e) => updateAddress("neighborhood", e.target.value)}
                  />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label className="flex items-center gap-2 text-primary font-bold">
                    <Search className="h-4 w-4" />
                    CEP {isFetchingCep && <Loader2 className="h-3 w-3 animate-spin" />}
                  </Label>
                  <Input
                    placeholder="00000-000"
                    className="rounded-xl border-primary/20 bg-primary/5 focus-visible:ring-primary shadow-inner"
                    value={formData.address?.zip || ""}
                    onChange={(e) => updateAddress("zip", e.target.value)}
                  />
                </div>
                <div className="space-y-2 col-span-3">
                  <Label>Cidade</Label>
                  <Input
                    value={formData.address?.city || ""}
                    onChange={(e) => updateAddress("city", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>UF</Label>
                  <Input
                    value={formData.address?.state || ""}
                    onChange={(e) => updateAddress("state", e.target.value)}
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createClient.isPending}>
              {createClient.isPending ? "Salvando..." : "Salvar Cliente"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
