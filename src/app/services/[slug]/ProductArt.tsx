import { useState } from 'react';
import css from './products.module.css';

const dish = 'Tomato toast';
export function Edition() {
  const [title,setTitle] = useState(dish);
  const [price,setPrice] = useState(16);
  const [layout,publish]=useState('Lunch menu');
  const [lead,feature]=useState(true);
  const headline=title.trim() || 'Untitled';
  return <div className={css.edition}>
    <div className={css.editor}>
      <h2>Supper</h2>
      <label>Publish to<select value={layout} onChange={e=>publish(e.target.value)}>
        {['Lunch menu','Magazine spread','Phone edition'].map(x=><option key={x}>{x}</option>)}
      </select></label>
      <label>Edit today’s special
        <input maxLength={24} value={title} placeholder="Untitled" onChange={e=>setTitle(e.target.value)}/>
      </label>
      <label>Price <output>${price}</output>
        <input type="range" min="8" max="30" value={price} onChange={e=>setPrice(e.target.valueAsNumber)}/>
      </label>
      <button onClick={()=>{setTitle(dish);setPrice(16);publish('Lunch menu');feature(true);}} disabled={title===dish&&price===16&&layout==='Lunch menu'&&lead}>Restore special</button>
      {layout!=='Lunch menu' && <button onClick={()=>feature(!lead)}>{lead?'Lead with the orchard':'Lead with the special'}</button>}
    </div>
    {layout!=='Lunch menu'?<div className={css.press}>
      <div className={css.issue} data-phone={layout==='Phone edition'} key={layout}>
        <header>Supper <small>Field notes / 01</small></header>
        <div className={css.photo} data-first={lead}/>
        <div className={css.story} role="status" key={String(lead)}>
          <small>{lead?'From the kitchen':'In the orchard'}</small>
          <strong>{lead?headline:'Green figs'}</strong>
          <span>{lead?'Today’s special · $'+price:'Picked this morning · $12'}</span>
        </div>
        <footer>{lead?'Next · Green figs':headline+' · $'+price}</footer>
      </div>
    </div>:<div className={css.press}>
      <div className={css.contents}>
        <strong>Lunch</strong>
        {['Brown butter','Green figs',headline,'Cold brew'].map((name,i)=>
          <div key={i}><span>{name}</span><span>${[8,12,price,5][i]}</span></div>)}
      </div>
      <div className={css.cover}>
        <div className={css.place} role="status">
          <strong>Today’s special <b key={price}>${price}</b></strong>
          <span key={headline}>{headline}</span>
        </div>
      </div>
    </div>}
  </div>;
}


