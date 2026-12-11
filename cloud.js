import { createClient } from './vendor/supabase.js?v=2.120.0';
import {createDeviceStorage} from './session.js?v=20261211-areas1';
export const deviceStorage=createDeviceStorage(localStorage,sessionStorage);

// Public project configuration. Permissions are enforced by the database, not this key.
export const cloud = createClient('https://tdkxexkctpswzoyagqcj.supabase.co', 'sb_publishable_j-rKJIPGPTd1-JXyhnPH1A_X1b2JHj0', {
  auth: { storageKey:'smw-account-session-v1', storage:deviceStorage, persistSession:true, autoRefreshToken:true, detectSessionInUrl:false }
});

// The login ID is entered by the user. Neither the ID nor its expected value is stored in source.
export async function loginEmail(id) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id.trim().toLowerCase()));
  return Array.from(new Uint8Array(bytes), b=>b.toString(16).padStart(2,'0')).join('')+'@login.smw.invalid';
}

export class AccountStore {
  user=null;
  versions=new Map();
  writing=false;
  reading=false;

  async authorize() {
    const {data:{user},error}=await cloud.auth.getUser();
    if(error||!user)throw Error('Entre com seu ID e senha para acessar.');
    const membership=await cloud.from('smw_members').select('user_id').eq('user_id',user.id).maybeSingle();
    if(membership.error)throw Error('Não foi possível verificar o acesso. Tente novamente.');
    if(!membership.data)throw Error('Esta conta não tem acesso ao Sistema SMW.');
    this.user=user;
    return user;
  }

  async read() {
    if(!this.user)throw Error('Sua sessão terminou. Entre novamente.');
    this.reading=true;
    try {
      let rows=[];
      for(let offset=0;;offset+=1000){
        const {data,error}=await cloud.from('smw_items').select('id,data,version').order('id').range(offset,offset+999);
        if(error)throw Error('Não foi possível carregar o planejamento. Verifique sua conexão.');
        rows.push(...data);if(data.length<1000)break;
      }
      this.versions=new Map(rows.map(r=>[r.id,r.version]));
      return {version:1,items:rows.map(r=>r.data)};
    } finally { this.reading=false; }
  }

  async write(previous,next) {
    if(!this.user)throw Error('Sua sessão terminou. Entre novamente.');
    if(this.writing||this.reading)throw Error('Aguarde a sincronização e tente novamente.');
    const before=new Map(previous.items.map(i=>[i.id,i])),after=new Map(next.items.map(i=>[i.id,i])),changes=[];
    for(const item of next.items){if(JSON.stringify(before.get(item.id))!==JSON.stringify(item))changes.push({op:'put',id:item.id,data:item,expected:this.versions.get(item.id)||0});}
    for(const item of previous.items){if(!after.has(item.id))changes.push({op:'delete',id:item.id,expected:this.versions.get(item.id)||0});}
    if(!changes.length)return previous;
    this.writing=true;
    try {
      const {error}=await cloud.rpc('smw_apply_changes',{changes});
      if(error){
        if(error.code==='40001')throw Error('Outro acesso alterou este item. Feche a edição, aguarde a atualização e abra o item novamente. Seu texto ainda está neste formulário.');
        throw Error('Não foi possível salvar na conta. Verifique a conexão e tente novamente.');
      }
      for(const change of changes){if(change.op==='delete')this.versions.delete(change.id);else this.versions.set(change.id,change.expected+1);}
      return next;
    } finally {this.writing=false;}
  }

  path(id){if(!this.user)throw Error('Entre novamente para acessar o arquivo.');return `${this.user.id}/${id}`;}
  async saveFile(id,file){
    if(file.size>50*1024*1024)throw Error('O plano gratuito aceita anexos de até 50 MB. Para arquivos maiores, adicione o link do original.');
    const {error}=await cloud.storage.from('smw-files').upload(this.path(id),file,{upsert:false,contentType:file.type||'application/octet-stream',cacheControl:'0'});
    if(error)throw Error('Não foi possível enviar o anexo. Verifique a conexão ou use um link para o arquivo.');
  }
  async getFile(id){const {data,error}=await cloud.storage.from('smw-files').download(this.path(id));if(error)throw Error('Não foi possível baixar o anexo da conta.');return data;}
  async deleteFile(id){const {error}=await cloud.storage.from('smw-files').remove([this.path(id)]);if(error)throw Error('Não foi possível remover o anexo.');}
  clear(){this.user=null;this.versions.clear();}
}
