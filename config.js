// Configuração do app Agenda da Igreja.
// Cole aqui os dados PÚBLICOS do seu projeto Supabase (Project URL e chave anon).
// A chave anon é pública por desenho; quem protege os dados são as regras do banco.
// NUNCA cole aqui a chave service_role nem a chave privada VAPID.
window.AGENDA_CONFIG = {
  supabaseUrl: "https://lwoasfylaecfrpgktyrd.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx3b2FzZnlsYWVjZnJwZ2t0eXJkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczNDUzMTIsImV4cCI6MjExMjkyMTMxMn0.BhjbO1ss75ZxgoPuVdi6Ip-rLLTvQqckOhL4k3DFGgc",
  // Chave pública dos avisos no celular (VAPID). Vazia = avisos desligados.
  vapidPublicKey: "BGBPYPYgm1b3OClmDSGI_LFJ4Wcyo4us8QIb-MQWMBQ677l_a6b0j69z0YFjQonhXAd94fJBMP19tVr5EILVYJM",
  // Banco separado de monitoramento (acessos, tempo de uso, bloqueios).
  monitorUrl: "https://ohisscpyjoufsadddjjw.supabase.co",
  monitorAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9oaXNzY3B5am91ZnNhZGRkamp3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3OTUyMDAsImV4cCI6MjExMzM3MTIwMH0.aQFfhN1xwfd3ol32uSAkgHAllEIhdiqE7usTCc2lYzU",
};
