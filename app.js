
const $ = id => document.getElementById(id);

function login(){
  const name=$('username').value.trim();
  const pass=$('password').value;
  if(!name||!pass){alert('Isi nama pengguna dan kata sandi dulu!');return}
  $('welcomeName').textContent=name;
  $('loginScreen').hidden=true;
  $('app').hidden=false;
}

function logout(){
  $('app').hidden=true;
  $('loginScreen').hidden=false;
  $('password').value='';
}

function showPage(page){
  document.querySelectorAll('.page').forEach(el=>el.hidden=true);
  $(page).hidden=false;
  const titles={
    home:'Beranda',chat:'Chat Kelas',games:'Game Center',
    attendance:'Absensi',members:'Anggota Kelas',
    schedule:'Jadwal & Tugas',voice:'Ruang Suara'
  };
  $('pageTitle').textContent=titles[page]||'CLASSVERSE';
}

function sendMessage(){
  const input=$('messageInput');
  const value=input.value.trim();
  if(!value)return;
  const item=document.createElement('div');
  item.className='message';
  const name=document.createElement('b');
  name.textContent=$('welcomeName').textContent+': ';
  item.append(name,document.createTextNode(value));
  $('messages').append(item);
  input.value='';
  $('messages').scrollTop=$('messages').scrollHeight;
}

function addAttendance(){
  const input=$('attendanceName');
  const name=input.value.trim();
  if(!name)return alert('Masukkan nama siswa!');
  const item=document.createElement('p');
  item.textContent='✅ '+name+' — Hadir';
  $('attendanceList').append(item);
  input.value='';
}

let board=Array(9).fill('');
let turn='X';
let playing=false;

function startGame(){
  board=Array(9).fill('');
  turn='X';
  playing=true;
  const area=$('gameArea');
  area.innerHTML='';
  for(let i=0;i<9;i++){
    const cell=document.createElement('button');
    cell.textContent='';
    cell.onclick=()=>playCell(i,cell);
    area.append(cell);
  }
  const status=document.createElement('p');
  status.id='gameStatus';
  status.style.gridColumn='1 / -1';
  status.textContent='Giliran: X';
  area.append(status);
}

function playCell(i,cell){
  if(!playing||board[i])return;
  board[i]=turn;
  cell.textContent=turn;
  const wins=[
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  const winner=wins.some(line=>line.every(n=>board[n]===turn));
  if(winner){
    $('gameStatus').textContent='🎉 '+turn+' menang!';
    playing=false;
  }else if(board.every(Boolean)){
    $('gameStatus').textContent='Seri!';
    playing=false;
  }else{
    turn=turn==='X'?'O':'X';
    $('gameStatus').textContent='Giliran: '+turn;
  }
}
