'use client';
import Link from 'next/link';
import { Adjust } from '@/components/Range';
import { track as recordEvent } from '@/data/events';
import { artworkFile } from '../../editions/Save';
import { Print } from '../../editions/Print';
import { useEdition } from '../../editions/Finish';
import { remember } from './session';
import { useEffect, useRef, useState } from 'react';
import { useStudio, useChoice, changeJob } from './session';
import { download, lampMark, sign } from './Proof';
import { plan } from './project';
import css from './table.module.css';

const formats = ['Poster', 'Card', 'Wallpaper', 'Calendar', 'Pattern'];
const papers = ['#f3f1ea', '#d9cdbd', '#21392f'];
export function Press() {
  const { job, line, active, editions } = useStudio();
  const edition=useEdition(active??'fell');
  const [plain,switchPlate]=useState(false);
  const [ready,setReady]=useState(true);
  const [warning,report]=useState('');
  const mounted=!!active&&!plain;
  const name=mounted?edition.title.trim()||'Untitled':plan(job).name;
  const proof=useRef<HTMLDivElement>(null);
  const signature=mounted?JSON.stringify(edition):'';
  const [format, setFormat] = useChoice('format'), [paper, stock] = useChoice('paper'), [offset, shift] = useChoice('offset'), [spacing, track] = useChoice('spacing'), [coverage, ink] = useChoice('coverage'), [depth, emboss] = useChoice('depth');
  const mark = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 ' + ((line?.w ?? 140) + 16) + ' ' + ((line?.h ?? 72) + 16) + '"><path fill="none" stroke="#18211d" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" d="' + (line?.d ?? lampMark) + '"/></svg>';
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current!, g = c.getContext('2d')!;
    const w = c.width = format === 1 ? 1600 : 1200, h = c.height = [1600, 900, 2400, 1600, 1200][format];
    const colour = paper === 2 ? '#fdfcf6' : '#18211d';
    g.fillStyle = papers[paper]; g.fillRect(0, 0, w, h);
    g.font = '600 150px ' + getComputedStyle(document.body).fontFamily;
    g.letterSpacing = spacing + 'px';
    const plate = (x: number, y: number, fill: string) => {
      g.save(); g.translate(x, y); g.fillStyle = fill;
      if (format === 4) {
        const inset = spacing + 2;
        for (let i = 0; i < 36; i++) sign(g, line, 22 + inset + (i % 6) * 200, 30 + inset + Math.floor(i / 6) * 200, 150 - 2 * inset, 130 - 2 * inset, fill);
      } else {
        if (format === 1) sign(g, line, 90, 80, 525, 430, fill);
        else sign(g, line, 110, h * 0.09, w - 220, h * (format === 3 ? 0.27 : 0.58), fill);
        g.fillText(name, 72, format === 3 ? 775 : h - 128, w - 144);
      }
      g.restore();
    };
    if (!mounted && depth) plate(3, 5, '#ffffff99');
    if (!mounted && offset) plate(offset, -offset, '#ee6038');
    if(!mounted) {
      g.globalAlpha = coverage / 100; plate(0, 0, colour); g.globalAlpha = 1;
    }
    if (format === 3) {
      const d = new Date(), month = d.getMonth(), year = d.getFullYear();
      g.fillStyle = colour; g.letterSpacing = '0px'; g.font = '500 54px ' + getComputedStyle(document.body).fontFamily;
      g.fillText(d.toLocaleString('en', { month: 'long', year: 'numeric' }), 76, 900);
      const first = (new Date(year, month, 1).getDay() + 6) % 7;
      Array.from('MTWTFSS').forEach((ch, i) => g.fillText(ch, 80 + 152 * i, 1000));
      for (let n = 1; n <= new Date(year, month + 1, 0).getDate(); n++) {
        const at = first + n - 1; g.fillText(String(n), 80 + at % 7 * 152, 1090 + 85 * Math.floor(at / 7));
      }
    }
    report('');
    if (!mounted) {setReady(true);return;}
    setReady(false);
    const image=new Image();
    const url=URL.createObjectURL(artworkFile(proof.current!.querySelector('svg')!));
    image.onload=()=>{
      if(format===4) {
        const gap=spacing+20;
        for(let row=0;row<4;row++)for(let col=0;col<5;col++){
          g.drawImage(image,24+col*232+gap/2,12+row*296+gap/2,204-gap,289-gap);
        }
      } else {
        const height=[1480,800,1580,760][format],width=height*600/850;
        g.drawImage(image,(w-width)/2,format===3?24:(h-height)/2,width,height);
      }
      setReady(true);
    };
    image.onerror=()=>report('The plate couldn’t load. Switch to the line or reopen the study.');
    image.src=url;
    return ()=>{image.onload=image.onerror=null;URL.revokeObjectURL(url)};
  }, [name, line, format, paper, offset, spacing, coverage, depth, mounted, signature]);
  return <section id="press" className={css.panel}>
    <div className={css.lead}>
      <h2>Newance Editions</h2>
      <Link href="/studio#editions">Apply these press settings to a study</Link>
      <p>Edition 01. Print your name and line. Move the second plate to see the inks slip out of register.</p>
    </div>
    <div className={css.split}>
      <div className={css.bed}>
        {mounted&&<div hidden ref={proof}><Print value={edition}/></div>}
        <canvas className={css.print} ref={canvas} role="img" aria-label={format === 4 ? 'Pattern' : name + ' ' + formats[format]} /></div>
      <div className={css.controls + ' ' + css.sheet}>
        {active&&<button className="btn" onClick={()=>switchPlate(!plain)}>{mounted?'Print the line only':'Use your study artwork'}</button>}
        <label>Name on the print<input disabled={!mounted && format===4} value={mounted?edition.title:job.name} maxLength={mounted?14:32}
          onChange={e=>mounted&&active?remember({editions:{...editions,[active]:{...edition,title:e.target.value}}}):changeJob({name:e.target.value})}/></label>
        <div className="picks">{formats.map((v, i) => <label key={v}><input name="format" type="radio" checked={format === i} onChange={() => setFormat(i)} />{v}</label>)}</div>
        <div className="picks">{['Bone', 'Sand', 'Pine'].map((v, i) => <label key={v}><input name="paper" type="radio" checked={paper === i} onChange={() => stock(i)} />{v}</label>)}</div>
        <Adjust label={format === 4 ? 'Pattern spacing' : 'Letter spacing'} min={-10} max={24} value={spacing} onValue={track} />
        <Adjust label="Registration" min={-30} max={30} value={offset} onValue={shift} />
        <Adjust label="Ink" min={40} max={100} value={coverage} display={coverage + '%'} onValue={ink} />
        <label><input type="checkbox" checked={depth} onChange={e => emboss(e.target.checked)} /> Emboss the paper</label>
        <div className={css.bar}><button className="btn decide" disabled={!ready} onClick={() => { download(canvas.current!, formats[format]); recordEvent('edition_download'); }}>Save {formats[format].toLowerCase()}</button>
          <a className="btn" download="Studio mark.svg" href={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(mark)}>Save mark as SVG</a>
          <button className="btn" disabled={!ready} onClick={() => print()}>Print edition or save PDF</button>
          <button className="btn" onClick={() => { setFormat(0); stock(0); shift(0); track(-2); ink(100); emboss(true); }}>Reset press</button></div>
        <p role="status">{warning || (ready ? name+' · '+formats[format]+' · PNG':'Preparing the plate…')}</p>
      </div>
    </div>
  </section>;
}
