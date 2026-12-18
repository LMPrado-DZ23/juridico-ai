import { createFileRoute } from '@tanstack/react-router';
import { useAuth } from "../hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { User, Mail, Lock, Camera, Loader2, Phone } from "lucide-react";
import { toast } from "sonner";
import { useState, useRef, useEffect } from "react";
import { supabase } from "../integrations/supabase/client";


export const Route = createFileRoute('/perfil')({
  component: ProfilePage,
});

function ProfilePage() {
  const { profile } = useAuth();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setPhone((profile as any).phone || "");
    }
  }, [profile]);

  const handleSave = async () => {
    if (!profile?.id) return;
    
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('users' as any)
        .update({ 
          full_name: fullName,
          phone: phone
        } as any)
        .eq('id', profile.id);

      if (error) throw error;
      toast.success("Perfil atualizado!");
    } catch (error) {
      console.error("Erro ao salvar perfil:", error);
      toast.error("Erro ao salvar. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile?.id) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Imagem deve ter no máximo 2MB");
      return;
    }

    setUploadingAvatar(true);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${profile.id}/avatar.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      
      const { error: updateError } = await supabase
        .from('users' as any)
        .update({ avatar_url: data.publicUrl } as any)
        .eq('id', profile.id);

      if (updateError) throw updateError;

      toast.success("Foto atualizada!");
    } catch (error) {
      console.error("Erro ao carregar avatar:", error);
      toast.error("Erro ao carregar imagem.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleChangePassword = async () => {
    if (!profile?.email) return;

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(profile.email, {
        redirectTo: window.location.origin + '/auth/reset-password',
      });

      if (error) throw error;
      toast.success("E-mail de redefinição enviado para " + profile.email);
    } catch (error) {
      console.error("Erro ao enviar e-mail de senha:", error);
      toast.error("Erro ao enviar e-mail.");
    }
  };

  return (
    <div className="container max-w-4xl py-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Meu Perfil</h1>
          <p className="text-muted-foreground">Gerencie suas informações pessoais e preferências.</p>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="bg-primary hover:bg-primary/90 text-white rounded-full px-6">
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Salvando...
            </>
          ) : (
            "Salvar Alterações"
          )}
        </Button>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        {/* Sidebar de Perfil */}
        <Card className="md:col-span-1 border-none shadow-sm bg-card">
          <CardContent className="pt-6 flex flex-col items-center text-center">
            <input 
              type="file" 
              ref={avatarInputRef} 
              accept="image/*" 
              className="hidden" 
              onChange={handleAvatarUpload} 
            />
            <div 
              className="relative group cursor-pointer mb-4"
              onClick={() => avatarInputRef.current?.click()}
            >
              <div className="h-32 w-32 rounded-full border-4 border-background shadow-xl bg-primary/10 flex items-center justify-center overflow-hidden">
                {uploadingAvatar ? (
                  <Loader2 className="h-8 w-8 text-primary animate-spin" />
                ) : profile?.avatar_url ? (
                  <img src={profile.avatar_url} className="h-32 w-32 rounded-full object-cover" alt="Avatar" />
                ) : (
                  <span className="text-4xl text-primary font-bold">
                    {profile?.full_name?.substring(0, 2).toUpperCase() || "US"}
                  </span>
                )}
              </div>
              <div className="absolute inset-0 flex flex-col items-center justify-center rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="text-white h-8 w-8 mb-1" />
                <span className="text-[10px] text-white font-bold uppercase">Alterar foto</span>
              </div>
            </div>
            <h2 className="text-xl font-bold">{profile?.full_name || 'Usuário'}</h2>
            <p className="text-sm text-muted-foreground mb-4">{profile?.email}</p>
            <div className="flex flex-wrap justify-center gap-2 w-full">
              <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider border border-primary/20">
                {profile?.role?.name || "Usuário"}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Formulário de Perfil */}
        <div className="md:col-span-2 space-y-6">
          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="border-b bg-muted/20 py-4">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <User size={18} className="text-primary" /> Informações Básicas
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="full_name" className="text-xs font-bold uppercase text-muted-foreground">Nome Completo</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="full_name" 
                      value={fullName} 
                      onChange={(e) => setFullName(e.target.value)} 
                      className="pl-10 h-11" 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-bold uppercase text-muted-foreground">E-mail Profissional</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input id="email" defaultValue={profile?.email} className="pl-10 h-11 bg-muted/30" disabled />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-xs font-bold uppercase text-muted-foreground">Telefone / WhatsApp</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="phone" 
                      value={phone} 
                      onChange={(e) => setPhone(e.target.value)} 
                      className="pl-10 h-11" 
                      placeholder="(00) 00000-0000"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="border-b bg-muted/20 py-4">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Lock size={18} className="text-primary" /> Segurança
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between p-4 rounded-xl border border-dashed bg-muted/5">
                <div className="space-y-1">
                  <p className="text-sm font-bold">Alterar Senha</p>
                  <p className="text-xs text-muted-foreground">Enviaremos um link de segurança para seu e-mail.</p>
                </div>
                <Button variant="outline" size="sm" onClick={handleChangePassword} className="rounded-full">Mudar Senha</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}