/* Help presents one learning path; it never resets or acts on an experiment. */
window.FloodTutorial=(()=>{
 'use strict';
 function close(){if(document.querySelector('#dialog')?.open)document.querySelector('#dialog').close();}
 function start(){close();window.navigate('classroom');}
 function open(){
  window.modal(`<div class="tutorial-menu"><span class="tutorial-eyebrow">学习指南 · 完成一轮实验</span><h2>先判断，再行动，最后解释结果。</h2><p>识别、预测和派遣都在课堂地图左侧，按需打开即可。</p><ol class="tutorial-quick-steps"><li><span>01</span><div><b>准备</b><p>创建实验，确认情景、预算与雨强后开始。</p></div></li><li><span>02</span><div><b>判断与行动</b><p>先提交孤岛识别与预测，再选择道路和队伍；派遣后推进或快进时间。</p></div></li><li><span>03</span><div><b>报告与复盘</b><p>对照预测和实际，解释决策依据，结束后导出报告。</p></div></li></ol><div class="actions"><button class="primary" data-tutorial="classroom">进入课堂实验 →</button><a href="tutorial.html" target="_blank" rel="noopener">查看完整平台教程 ↗</a></div><p class="tutorial-note">单机记录保存在当前浏览器；此指南不会清空、派遣或推进已有实验。</p></div>`);
 }
 document.addEventListener('click',event=>{const button=event.target.closest('[data-tutorial]');if(!button||button.disabled)return;if(['classroom','start','real'].includes(button.dataset.tutorial))start();else if(button.dataset.tutorial==='menu')open();else if(['exit','dismiss'].includes(button.dataset.tutorial))close();});
 return Object.freeze({open,start,close});
})();

(()=>{
 'use strict';
 const video=document.getElementById('tutorial-video');if(!video)return;
 const media=document.getElementById('tutorial-media'),status=document.getElementById('video-status'),toggle=document.getElementById('video-toggle'),retry=document.getElementById('video-retry'),fallback=document.getElementById('video-file'),chapters=[...document.querySelectorAll('[data-video-seek]')];
 let source='',loading=null,request=0;
 function message(text,error=false){status.textContent=text;status.classList.toggle('is-error',error);retry.hidden=!error;}
 async function ensure(){
  if(source)return;if(loading)return loading;
  loading=(async()=>{message('正在准备视频，请稍候…');await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
   const encoded=media.textContent.trim(),chunks=[];for(let at=0;at<encoded.length;at+=32768){const bytes=atob(encoded.slice(at,at+32768)),chunk=new Uint8Array(bytes.length);for(let i=0;i<bytes.length;i++)chunk[i]=bytes.charCodeAt(i);chunks.push(chunk);}
   source=URL.createObjectURL(new Blob(chunks,{type:'video/mp4'}));video.src=source;video.load();fallback.href=source;fallback.hidden=false;
  })();try{await loading;}finally{loading=null;}
 }
 function metadata(){return new Promise((resolve,reject)=>{if(video.readyState>=1)return resolve();const timer=setTimeout(()=>done(new Error('加载时间较长，请重试。')),18000);function done(error){clearTimeout(timer);video.removeEventListener('loadedmetadata',loaded);video.removeEventListener('error',failed);error?reject(error):resolve();}function loaded(){done();}function failed(){done(new Error('此浏览器暂时无法解码视频。'));}video.addEventListener('loadedmetadata',loaded,{once:true});video.addEventListener('error',failed,{once:true});});}
 async function play(time){const current=++request;try{await ensure();await metadata();if(current!==request)return;if(typeof time==='number')video.currentTime=Math.min(time,Math.max(0,video.duration-.1));await video.play();}catch(error){if(current!==request||error.name==='AbortError')return;toggle.textContent='播放演示';message('播放未开始。请重试，或点“下载 MP4”后用系统播放器观看。',true);}}
 toggle.addEventListener('click',()=>{if(video.paused)play();else{request++;video.pause();}});
 document.getElementById('video-restart').addEventListener('click',()=>play(0));
 retry.addEventListener('click',()=>{if(source){video.src=source;video.load();}play();});
 document.getElementById('video-rate').addEventListener('change',event=>{video.playbackRate=Number(event.target.value);});
 chapters.forEach(button=>button.addEventListener('click',()=>play(Number(button.dataset.videoSeek))));
 document.querySelector('.study-video-details').addEventListener('toggle',event=>{if(event.target.open)ensure().catch(()=>message('视频加载失败，请重试。',true));else{request++;video.pause();}});
 video.addEventListener('waiting',()=>message('视频正在缓冲，请稍候…'));
 video.addEventListener('loadedmetadata',()=>{if(video.paused)message('视频已就绪，点击播放即可观看。');});
 video.addEventListener('playing',()=>{toggle.textContent='暂停演示';message('正在播放 · 含讲解与中文字幕，可随时暂停后回平台练习。');});
 video.addEventListener('pause',()=>{toggle.textContent=video.ended?'从头观看':'继续观看';if(!video.error)message(video.ended?'已看完，可回到课堂完成自己的实验。':'已暂停，可阅读文字或回平台尝试。');});
 video.addEventListener('error',()=>message('视频暂时无法播放。请重试，或下载 MP4 后用系统播放器观看。',true));
 video.addEventListener('timeupdate',()=>{let current=chapters[0];chapters.forEach(button=>{if(Number(button.dataset.videoSeek)<=video.currentTime)current=button;});chapters.forEach(button=>{if(button===current)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current');});});
})();
