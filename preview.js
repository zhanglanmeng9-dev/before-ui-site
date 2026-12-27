// Propagate an explicit demo URL to the phone frame, including on reload.
const preview = document.querySelector('#preview');
preview.src = new URLSearchParams(location.search).get('demo')==='1' ? 'app.html?demo=1' : 'app.html';
window.addEventListener('message',event=>{
    if(event.source!==preview.contentWindow || !['before:demo','before:personal'].includes(event.data)) return;
    location.replace(event.data==='before:demo'?'index.html?demo=1':'index.html');
});
