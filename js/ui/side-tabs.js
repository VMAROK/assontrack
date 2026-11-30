/* side tabs: remember hidden/shown */
(()=>{try{if(localStorage.getItem("aot-navmini")==="1")document.documentElement.classList.add("nav-mini")}catch(_){}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-navside]");if(!b)return;e.preventDefault();e.stopPropagation();const on=document.documentElement.classList.toggle("nav-mini");try{localStorage.setItem("aot-navmini",on?"1":"0")}catch(_){}},true)})();
