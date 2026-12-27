/* Demo videos: the player loads only when someone presses play, so pages stay fast.
   To add or change a class video: edit data-drive on the button (the id in the Google Drive link). The file must be shared as "Anyone with the link". */
(function(){
var c=document.createElement("style");
c.textContent=".dv{position:relative;display:block;width:100%;aspect-ratio:16/9;padding:0;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:#000;cursor:pointer;color:#fff;font:inherit}"+
".dv img{width:100%;height:100%;object-fit:cover;display:block;opacity:.82;transition:opacity .2s}.dv:hover img{opacity:1}"+
".dv i{position:absolute;inset:0;margin:auto;width:68px;height:68px;border-radius:50%;background:var(--hot)}.dv i::after{content:'';position:absolute;left:27px;top:21px;border-left:20px solid #140800;border-top:13px solid transparent;border-bottom:13px solid transparent}"+
".dvf{width:100%;aspect-ratio:16/9;border:1px solid var(--line);border-radius:14px;background:#000;display:block}"+
".dv-main{max-width:980px}.dv-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px;margin-top:28px}.dv-grid.two{grid-template-columns:repeat(2,minmax(0,1fr))}.dv-card h3{margin:14px 0 4px;font-size:1.15rem}.dv-card p{margin:0;color:var(--muted)}.dv-card .dv i{transform:scale(.8)}"+
".dv-alt{display:inline-block;margin-top:8px;padding:6px 0;font-size:.95rem}.dv-cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}"+
"@media(max-width:1100px){.dv-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){.dv-grid,.dv-grid.two{grid-template-columns:minmax(0,1fr)}}";
document.head.appendChild(c);
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest(".dv");if(!b)return;var v;
  Array.prototype.forEach.call(document.querySelectorAll("video.dvf"),function(x){x.pause()});
  if(b.dataset.drive){v=document.createElement("iframe");v.src="https://drive.google.com/file/d/"+b.dataset.drive+"/preview";v.allow="autoplay; fullscreen";v.allowFullscreen=true;v.title=b.getAttribute("aria-label").replace(/^Play: /,"")}
  else{v=document.createElement("video");v.src=b.dataset.mp4;v.controls=true;v.playsInline=true;v.autoplay=true;v.poster=b.querySelector("img").getAttribute("src");
    var t=document.createElement("track");t.kind="captions";t.srclang="en";t.label="English";t.src=b.dataset.vtt;t.default=true;v.appendChild(t)}
  v.className="dvf";b.parentNode.replaceChild(v,b);if(v.play){var p=v.play();if(p&&p.catch)p.catch(function(){})}v.focus&&v.focus();
});
})();
