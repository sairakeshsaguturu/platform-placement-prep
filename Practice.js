import React, {useState, useEffect} from 'react';
import axios from 'axios';
const API = process.env.REACT_APP_API_BASE_URL || '';
function QuestionCard({q, index, onSelect, selected}){
  return (
    <div className="card question">
      <div style={{display:'flex',justifyContent:'space-between'}}>
        <div><strong>{index+1}. {q.title}</strong></div>
        <div className="muted">{q.difficulty}</div>
      </div>
      <p className="muted" style={{marginTop:8}}>{q.description}</p>
      <div style={{marginTop:8}}>
        {q.options && q.options.map((opt,i)=>(<div key={i} className={'option '+(selected===i ? 'selected' : '')} onClick={()=>onSelect(q._id,i)}>{opt}</div>))}
      </div>
    </div>
  );
}
export default function Practice(){
  const [loading,setLoading]=useState(true);
  const [questions,setQuestions]=useState([]);
  const [sessionId,setSessionId]=useState(null);
  const [selectedMap,setSelectedMap]=useState({});
  const [result,setResult]=useState(null);

  useEffect(()=>{ const start = async ()=>{ try{ const res = await axios.post(API + '/api/practice/start',{ numQuestions:5 }); setSessionId(res.data.data.sessionId); setQuestions(res.data.data.questions); }catch(e){ alert('Start session failed - check API URL'); } setLoading(false); }; start(); },[]);

  const onSelect = (qid, idx)=> setSelectedMap(prev=> ({...prev,[qid]:idx}));
  const submit = async ()=>{
    const answers = Object.keys(selectedMap).map(k=> ({ questionId:k, answerIndex:selectedMap[k] }));
    try{ const res = await axios.post(API + '/api/practice/submit', { sessionId, answers }); setResult(res.data.data); }catch(e){ alert('Submit failed'); }
  };

  return (
    <div>
      <div className="card" style={{marginBottom:12}}>
        <div style={{display:'flex',justifyContent:'space-between'}}><div><h2 style={{margin:0}}>Practice Session</h2><div className="muted">Quick mock</div></div><div><button className="btn" onClick={()=>window.location.reload()}>Restart</button></div></div>
      </div>
      {loading && <div className="card">Loading...</div>}
      {!loading && result && <div className="card"><h3>Result</h3><p className="muted">Score: <strong>{result.score}</strong> / {questions.length}</p></div>}
      {!loading && !result && <div className="grid"><div className="card" style={{gridColumn:'span 3'}}>{questions.map((q,i)=>(<QuestionCard key={q._id} q={q} index={i} onSelect={onSelect} selected={selectedMap[q._id]} />))}<div style={{display:'flex',justifyContent:'flex-end',marginTop:12}}><button className="btn" onClick={submit}>Submit Answers</button></div></div></div>}
    </div>
  );
}
