/* Offline-capable, dependency-free parser for common BibTeX records.
 * Supports balanced braces, quoted values, @string, concatenation, and nested groups.
 * No HTML is generated from input. */
(function(root){
  "use strict";
  const months={jan:"January",feb:"February",mar:"March",apr:"April",may:"May",jun:"June",jul:"July",aug:"August",sep:"September",oct:"October",nov:"November",dec:"December"};
  function parseBibTeX(source){
    let i=0;const entries=[],macros={...months},errors=[];
    const ws=()=>{while(i<source.length){if(/\s/.test(source[i]))i++;else if(source[i]==="%"){while(i<source.length&&source[i]!=="\n")i++;}else break;}};
    const word=()=>{ws();const j=i;while(i<source.length&&/[\w:./+\-]/.test(source[i]))i++;return source.slice(j,i);};
    function braceGroup(){i++;let depth=1,s="";while(i<source.length){const c=source[i++];if(c==="\\"){s+=c+(source[i++]||"");continue;}if(c==="{")depth++;if(c==="}"){depth--;if(!depth)return s;}s+=c;}throw Error("Unclosed brace group");}
    function quoteGroup(){i++;let depth=0,s="";while(i<source.length){const c=source[i++];if(c==="\\"){s+=c+(source[i++]||"");continue;}if(c==="{")depth++;if(c==="}")depth--;if(c==='"'&&depth===0)return s;s+=c;}throw Error("Unclosed quote");}
    function value(){let s="";while(i<source.length){ws();if(source[i]==="{")s+=braceGroup();else if(source[i]==='"')s+=quoteGroup();else{const w=word();if(!w)throw Error("Missing field value");s+=macros[w.toLowerCase()]??w;}ws();if(source[i]!=="#")break;i++;}return s;}
    while(i<source.length){ws();if(source[i]!=="@"){i++;continue;}const begin=i++;try{
      const type=word().toLowerCase();ws();const open=source[i++];if(!["{","("].includes(open))throw Error("Missing entry delimiter");
      const close=open==="{"?"}":")";
      if(type==="comment"||type==="preamble"){let depth=1;while(i<source.length&&depth){let c=source[i++];if(c==="\\")i++;else if(c===open)depth++;else if(c===close)depth--;}continue;}
      if(type==="string"){const key=word().toLowerCase();ws();if(source[i++]!=="=")throw Error("Missing =");macros[key]=value();ws();if(source[i]===","){i++;ws();}if(source[i++]!==close)throw Error("Invalid @string");continue;}
      ws();const k=i;while(i<source.length&&source[i]!==","&&source[i]!==close)i++;const key=source.slice(k,i).trim();if(!key)throw Error("Missing cite key");
      const fields=Object.create(null);if(source[i]===",")i++;let ended=false;
      while(i<source.length){ws();if(source[i]===close){i++;ended=true;break;}if(source[i]===","){i++;continue;}const name=word().toLowerCase();ws();if(!name||source[i++]!=="=")throw Error("Invalid field");fields[name]=value();ws();if(source[i]===",")i++;else if(source[i]!==close)throw Error("Missing comma");}
      if(!ended)throw Error("Unclosed entry");
      entries.push({type,key,fields,raw:source.slice(begin,i)});
    }catch(e){errors.push("At character "+begin+": "+e.message);const next=source.indexOf("@",Math.max(i,begin+1));i=next===-1?source.length:next;}}
    return {entries,errors};
  }
  const clean=s=>String(s||"").replace(/\\&/g,"&").replace(/\\%/g,"%").replace(/\\_/g,"_").replace(/\\textasciitilde\s*/g,"~").replace(/[{}]/g,"").replace(/--/g,"–").replace(/~/g," ").replace(/\s+/g," ").trim();
  function authorName(name){const p=clean(name).split(",").map(s=>s.trim());return p.length===2?p[1]+" "+p[0]:p.join(", ");}
  function authors(s){return String(s||"").split(/\s+and\s+/i).map(authorName).filter(Boolean).join(", ");}
  const title=e=>clean(e.fields.title)||e.key;
  const year=e=>clean(e.fields.year)||"n.d.";
  const venue=e=>clean(e.fields.journal||e.fields.booktitle||e.fields.publisher||e.fields.school);
  function safeUrl(raw){try{const u=new URL(String(raw||"").trim().replace(/[{}]/g,"").replace(/\\&/g,"&"));return ["https:","http:"].includes(u.protocol)?u.href:"";}catch{return "";}}
  function doiUrl(e){let doi=String(e.fields.doi||"").trim().replace(/[{}]/g,"").replace(/^https?:\/\/(dx\.)?doi\.org\//i,"");return /^10\.\d{4,9}\/\S+$/.test(doi)?"https://doi.org/"+doi:"";}
  const link=e=>safeUrl(e.fields.url)||doiUrl(e);
  const label=e=>({article:"Journal article",inproceedings:"Conference paper",conference:"Conference paper",book:"Book",incollection:"Book chapter",phdthesis:"Thesis",mastersthesis:"Thesis",misc:"Other",techreport:"Report"})[e.type]||e.type;
  const sort=entries=>[...entries].sort((a,b)=>(Number(year(b))||0)-(Number(year(a))||0));
  function matches(e,q){return clean([title(e),authors(e.fields.author),venue(e),e.fields.keywords,e.fields.doi,year(e),e.key].join(" ")).toLowerCase().includes(q.toLowerCase().trim());}
  function citation(e){const v=venue(e),vol=clean(e.fields.volume),num=clean(e.fields.number),pages=clean(e.fields.pages);return [authors(e.fields.author)+". ("+year(e)+").",title(e)+".",v+(vol?", "+vol:"")+(num?"("+num+")":"")+(pages?", "+pages:"")+".",doiUrl(e)||link(e)].filter(Boolean).join(" ");}
  root.NHBib={parseBibTeX,clean,authors,title,year,venue,link,label,sort,matches,citation,doiUrl};
  if(typeof module!=="undefined")module.exports=root.NHBib;
})(typeof window!=="undefined"?window:globalThis);
