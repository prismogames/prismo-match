// ---------- Prismo Match ca aplicatie Android: reclame AdMob, butonul Inapoi, sunetul in fundal ----------
// TESTING=true: reclame de test Google (obligatoriu cat timp testam, ca sa nu fie blocat contul AdMob).
// La lansarea in productie: TESTING:false -> se folosesc automat ID-urile reale de mai jos.
const ADS_REAL={
  REWARDED_ID:'ca-app-pub-3924924737837007/4888389116',      // Match Rewarded (AdMob Prismo Match)
  INTERSTITIAL_ID:'ca-app-pub-3924924737837007/4361775500'   // Match Interstitial
};
const ADS_TEST={
  REWARDED_ID:'ca-app-pub-3940256099942544/5224354917',      // unitati de test Google
  INTERSTITIAL_ID:'ca-app-pub-3940256099942544/1033173712'
};
const ADS_TESTING=false;
const ADS_CONFIG=Object.assign({
  TESTING:ADS_TESTING,
  INTER_EVERY:3, INTER_FROM:8, INTER_GAP:180000              // o reclama la 3 victorii, de la nivelul 8, minim 3 minute
},ADS_TESTING?ADS_TEST:ADS_REAL);
(function(){
  const cap=window.Capacitor, native=!!(cap&&cap.isNativePlatform&&cap.isNativePlatform());
  if(!native)return;
  const plug=()=>cap.Plugins&&cap.Plugins.AdMob;
  function call(m,o){const P=plug();if(P&&typeof P[m]==='function')return P[m](o||{});if(typeof cap.nativePromise==='function')return cap.nativePromise('AdMob',m,o||{});return Promise.reject(new Error('no AdMob'))}
  let ready=false,rL=false,rBusy=false,iL=false,iBusy=false,lastInter=Date.now(),wins=0;
  async function prepR(){if(!ready||rL||rBusy)return;rBusy=true;try{await call('prepareRewardVideoAd',{adId:ADS_CONFIG.REWARDED_ID,isTesting:ADS_CONFIG.TESTING});rL=true}catch(e){setTimeout(prepR,30000)}rBusy=false}
  async function prepI(){if(!ready||iL||iBusy)return;iBusy=true;try{await call('prepareInterstitial',{adId:ADS_CONFIG.INTERSTITIAL_ID,isTesting:ADS_CONFIG.TESTING});iL=true}catch(e){setTimeout(prepI,60000)}iBusy=false}
  function mute(m){try{if(m){MUSIC.stop&&MUSIC.stop()}else{MUSIC.sync&&MUSIC.sync()}}catch(e){}try{const c=SFX.ctx;if(c){m?c.suspend():c.resume()}}catch(e){}}
  window.PrismoAds={
    rewarded(ok,fail){
      if(!rL){prepR();fail&&fail();return}
      rL=false;let got=false,h=null;const P=plug();mute(true);
      (async()=>{try{if(P&&P.addListener)h=await P.addListener('onRewardedVideoAdReward',()=>{got=true})}catch(e){}
        try{const it=await call('showRewardVideoAd');got=got||!!(it&&(it.amount!==undefined||it.type!==undefined))}catch(e){}
        try{h&&h.remove&&h.remove()}catch(e){}mute(false);prepR();lastInter=Date.now();
        if(got)ok&&ok();else{try{toast('Watch the whole ad to get the reward')}catch(e){}}})();
    }
  };
  // recenzie Google Play in aplicatie (fereastra oficiala cu stele, fara sa iesi din joc)
  window.PrismoReview=function(){try{const P=cap.Plugins&&cap.Plugins.InAppReview;const pr=P&&P.requestReview?P.requestReview():(typeof cap.nativePromise==='function'?cap.nativePromise('InAppReview','requestReview',{}):null);if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}};
  // reclama intre niveluri: dupa ecranul de victorie, inainte sa revii acasa
  const home0=window.home;
  if(typeof home0==='function'){
    window.home=function(fromWin){
      if(fromWin){wins++;const L=+(localStorage.getItem('pm-level')||1);
        if(iL&&wins>=ADS_CONFIG.INTER_EVERY&&L>=ADS_CONFIG.INTER_FROM&&Date.now()-lastInter>=ADS_CONFIG.INTER_GAP){
          wins=0;iL=false;mute(true);
          return call('showInterstitial').catch(()=>{}).then(()=>{mute(false);lastInter=Date.now();prepI();home0(fromWin)});
        }
      }
      return home0(fromWin);
    };
  }
  (async function init(){
    try{await call('initialize',{initializeForTesting:ADS_CONFIG.TESTING})}catch(e){return}
    try{const i=await call('requestConsentInfo');if(i&&i.isConsentFormAvailable&&i.status==='REQUIRED')await call('showConsentForm')}catch(e){}
    ready=true;prepR();setTimeout(prepI,20000);
  })();
  // sunetul se opreste cand aplicatia trece in fundal
  document.addEventListener('visibilitychange',()=>{try{const c=SFX.ctx;if(c){document.hidden?c.suspend():c.resume()}}catch(e){}try{if(document.hidden)MUSIC.stop&&MUSIC.stop();else MUSIC.sync&&MUSIC.sync()}catch(e){}});
  // butonul Inapoi: inchide ce e deschis; in nivel pune pauza; acasa iese din aplicatie
  const A=cap.Plugins&&cap.Plugins.App;
  if(A&&A.addListener)A.addListener('backButton',()=>{
    const scr=['caveScr','dropScr','passScr','cardScr','packScr'].map(id=>document.getElementById(id)).find(Boolean);
    if(scr){const x=scr.querySelector('.xb');x?x.click():scr.remove();return}
    const ov=document.getElementById('ov');
    if(ov&&!ov.hidden){const b=ov.querySelector('.xb,#ovb2,#ovb');b&&b.click();return}
    const sc=document.getElementById('scr');
    if(sc&&!sc.hidden){const h=document.querySelector('.tabs [data-tab=home]');h&&h.click();return}
    const hm=document.getElementById('home');
    if(hm&&hm.hidden){const p=document.getElementById('bPause');p&&p.click();return}
    A.minimizeApp?A.minimizeApp():A.exitApp();
  });
})();
