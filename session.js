export const SESSION_KEY='smw-account-session-v1';
export const REMEMBER_KEY='smw-remember-device-v1';

// A sessão fica no dispositivo somente quando a pessoa faz essa escolha.
// Sem a opção marcada, sobrevive às navegações e ao recarregamento da aba.
export function createDeviceStorage(local,temporary){
  let remember=local.getItem(REMEMBER_KEY)==='yes'||(!local.getItem(REMEMBER_KEY)&&!!local.getItem(SESSION_KEY));
  return {
    get remember(){return remember;},
    choose(value){
      const current=this.getItem(SESSION_KEY);
      remember=!!value;
      local.setItem(REMEMBER_KEY,remember?'yes':'no');
      if(current)this.setItem(SESSION_KEY,current);
    },
    getItem(key){return (remember?local:temporary).getItem(key);},
    setItem(key,value){const target=remember?local:temporary,other=remember?temporary:local;target.setItem(key,value);other.removeItem(key);},
    removeItem(key){local.removeItem(key);temporary.removeItem(key);}
  };
}
