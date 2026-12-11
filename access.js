import {cloud,loginEmail,deviceStorage} from './cloud.js?v=20261211-areas1';
export const AREA_NAMES={social:'Social Media',support:'Suporte'};
export class WrongAreaError extends Error{
  constructor(areas){super(`Você está na área errada. Este acesso pertence à área de ${areas.map(a=>AREA_NAMES[a]).join(' e ')}. Selecione a área correta para entrar.`);this.name='WrongAreaError';this.areas=areas;}
}
export async function allowedAreas(user){
  const results=await Promise.all([
    cloud.from('smw_members').select('user_id').eq('user_id',user.id).eq('enabled',true).maybeSingle(),
    cloud.from('support_members').select('user_id').eq('user_id',user.id).eq('enabled',true).maybeSingle()
  ]);
  if(results.some(r=>r.error))throw Error('Não foi possível verificar a área deste acesso. Confira a conexão e tente novamente.');
  return ['social','support'].filter((_,i)=>results[i].data);
}
export async function requireArea(area){
  const {data:{user},error}=await cloud.auth.getUser();
  if(error||!user)throw Error('Sua sessão terminou. Entre novamente.');
  const areas=await allowedAreas(user);
  if(!areas.includes(area)){if(areas.length)throw new WrongAreaError(areas);throw Error('Esta conta ainda não tem acesso às áreas do sistema.');}
  return user;
}
export async function signInArea({identifier,password,area,remember}){
  if(!AREA_NAMES[area])throw Error('Escolha a área que deseja acessar.');
  deviceStorage.choose(remember);
  const email=identifier.includes('@')?identifier.trim().toLowerCase():await loginEmail(identifier);
  const {error}=await cloud.auth.signInWithPassword({email,password});
  if(error)throw Error(error.status===429?'Muitas tentativas. Aguarde um pouco e tente novamente.':'Não foi possível entrar. Confira o ID ou e-mail e a senha.');
  return requireArea(area);
}
