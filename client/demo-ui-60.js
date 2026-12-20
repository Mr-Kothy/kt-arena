// Movement test: the game is a real game for the camera and the input handlers (inGame, no background spin), so the camera can be turned.
{const b=document.getElementById('kmove');if(b)b.addEventListener('click',()=>{try{inGame=true;bgSpin=false;dirty=true;}catch(e){}});}
