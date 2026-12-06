// Домашняя работа 12. async/await и параллельные задачи
console.log('Старт! Файл подключён');

// Ваш код — ниже.
const loadBtn=document.getElementById('load');
const failBtn=document.getElementById('fail');
const result=document.getElementById('result');
const loading=document.getElementById('loading');

class NetworkError extends Error{
  constructor(msg){
    super(msg);
    this.name='NetworkError';
  }
}
class NotFoundError extends Error{
  constructor(msg){
    super(msg); 
    this.name='NotFoundError';}
}
class TimeoutError extends Error{
  constructor(msg){
    super(msg); 
    this.name='TimeoutError';}
}

const delay=(ms) => new Promise((resolve)=>setTimeout(resolve, ms));
async function source(ms, data, error=null){
  await delay(ms);
  if(error) {throw error;}
  return data;
}
function createTasks(fail){
  return [
    {
      name: 'Отряды',
      run:()=>source(700, ['Альфа', 'Браво', 'Чарли'],
        fail? new NetworkError('сервер отрядов недоступен'):null)
    },
    {
      name: 'Маршруты',
      run:()=>source(1200, ['Перевал', 'Долина', 'Ущелье'],
        fail? new NotFoundError('маршруты не найдены (404)'):null)
    },
    {
      name: 'Припасы',
      run:()=>source(1500,{еда: 120, вода: 300, топливо: 45},
        fail? new TimeoutError('припасы не ответили вовремя'):null)
    }
  ];
}

async function run(fail){
  loading.textContent='Загрузка';
  result.textContent='Запрашиваем источники';
  result.classList.remove('error');

  const tasks=createTasks(fail);
  const settled=await Promise.allSettled(tasks.map((t) => t.run()));
  const lines=settled.map((s, i) =>{
    const name=tasks[i].name;
    if (s.status==='fulfilled'){
      return `${name}: ${JSON.stringify(s.value)}`;
    }
    return `${name}: ${s.reason.name} — ${s.reason.message}`;
  });

  const ok=settled.filter((s)=>s.status==='fulfilled').length;
  const bad=settled.length-ok;
  result.textContent=`${lines.join('\n')}\n\nИтог: успешно ${ok}, с ошибкой ${bad}, всего ${settled.length}`;
  if(bad>0){result.classList.add('error');}
  loading.textContent='Готово';
}

loadBtn.addEventListener('click',()=>run(false));
failBtn.addEventListener('click',()=>run(true));