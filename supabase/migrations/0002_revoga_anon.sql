-- Funções auxiliares de RLS não precisam ser chamadas sem login
revoke execute on function public.usuario_ativo() from anon, public;
revoke execute on function public.ve_valores() from anon, public;
revoke execute on function public.is_diretoria() from anon, public;
grant execute on function public.usuario_ativo() to authenticated;
grant execute on function public.ve_valores() to authenticated;
grant execute on function public.is_diretoria() to authenticated;
