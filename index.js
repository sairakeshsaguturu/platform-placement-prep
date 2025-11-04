const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 5000;

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/placement-prep';
mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

const { Schema } = mongoose;
const UserSchema = new Schema({
  name: String,
  email: { type: String, unique: true, required: true },
  passwordHash: String,
  role: { type: String, default: 'student' },
  profile: { college: String, skills: [String] }
}, { timestamps:true });

const QuestionSchema = new Schema({
  title: String,
  description: String,
  options: [String],
  answerIndex: Number,
  difficulty: { type: String, default: 'medium' },
  tags: [String]
}, { timestamps:true });

const PracticeSessionSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref:'User' },
  questionIds: [{ type: Schema.Types.ObjectId, ref:'Question' }],
  answers: [{ question: { type: Schema.Types.ObjectId, ref:'Question' }, answerIndex: Number, correct: Boolean }],
  score: Number
}, { timestamps:true });

const User = mongoose.model('User', UserSchema);
const Question = mongoose.model('Question', QuestionSchema);
const PracticeSession = mongoose.model('PracticeSession', PracticeSessionSchema);

// Auth
app.post('/api/auth/register', async (req,res)=>{
  try{
    const { name, email, password } = req.body;
    if(!email || !password) return res.status(400).json({ success:false, error:'Missing fields' });
    const existing = await User.findOne({ email });
    if(existing) return res.status(400).json({ success:false, error:'User exists' });
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash: hash });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'devjwt');
    res.json({ success:true, data:{ token, user: { id:user._id, name:user.name, email:user.email } } });
  }catch(err){ res.status(500).json({ success:false, error:err.message }); }
});

app.post('/api/auth/login', async (req,res)=>{
  try{
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if(!user) return res.status(400).json({ success:false, error:'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash || '');
    if(!ok) return res.status(400).json({ success:false, error:'Invalid credentials' });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'devjwt');
    res.json({ success:true, data:{ token, user: { id:user._id, name:user.name, email:user.email } } });
  }catch(err){ res.status(500).json({ success:false, error:err.message }); }
});

const authMiddleware = (req,res,next)=>{
  const auth = req.headers.authorization;
  if(!auth) return res.status(401).json({ success:false, error:'No token' });
  const token = auth.replace('Bearer ','').trim();
  try{
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'devjwt');
    req.userId = payload.id;
    next();
  }catch(e){ return res.status(401).json({ success:false, error:'Invalid token' }); }
};

app.get('/api/questions', async (req, res) => {
  try {
    const questions = await Question.find().limit(200).lean();
    res.json({ success:true, data: questions });
  } catch (err) { res.status(500).json({ success:false, error: err.message }); }
});

app.post('/api/questions', authMiddleware, async (req,res)=>{
  try{ const q = await Question.create(req.body); res.json({ success:true, data:q }); }catch(err){ res.status(500).json({ success:false, error: err.message }); }
});

app.post('/api/practice/start', async (req, res) => {
  try {
    const { userId, numQuestions = 5 } = req.body;
    const questions = await Question.aggregate([{ $sample: { size: Number(numQuestions) } }]);
    const session = await PracticeSession.create({ user: userId || null, questionIds: questions.map(q=>q._id), answers: [], score: 0 });
    res.json({ success:true, data: { sessionId: session._id, questions } });
  } catch (err) { res.status(500).json({ success:false, error: err.message }); }
});

app.post('/api/practice/submit', async (req, res) => {
  try {
    const { sessionId, answers } = req.body;
    const session = await PracticeSession.findById(sessionId);
    if (!session) return res.status(404).json({ success:false, error:'Session not found' });
    const questionDocs = await Question.find({_id: { $in: session.questionIds }});
    const qMap = {}; questionDocs.forEach(q=> qMap[q._id] = q);
    let score = 0;
    const processed = answers.map(a=> { const q = qMap[a.questionId] || {}; const correct = q.answerIndex === a.answerIndex; if (correct) score++; return { question: a.questionId, answerIndex: a.answerIndex, correct }; });
    session.answers = processed; session.score = score; await session.save();
    res.json({ success:true, data: { sessionId: session._id, score } });
  } catch (err) { res.status(500).json({ success:false, error: err.message }); }
});

app.post('/api/seed', async (req,res)=>{
  try{
    await Question.deleteMany({});
    const sample = [
      { title:'Two Sum', description:'Find two numbers that add up to target', options:['Use map','Brute force','Sort+two pointers','DP'], answerIndex:0, difficulty:'easy', tags:['array']},
      { title:'Reverse Linked List', description:'Reverse a singly linked list', options:['Iterative','Recursive','Using stack','Cannot'], answerIndex:0, difficulty:'easy', tags:['linkedlist']},
      { title:'LIS', description:'Find LIS length', options:['DP O(n^2)','Patience sorting O(n log n)','Binary search','Greedy'], answerIndex:1, difficulty:'hard', tags:['dp']},
      { title:'Binary Search', description:'Search in sorted array', options:['Linear scan','Binary search','Hashmap','Two pointers'], answerIndex:1, difficulty:'easy', tags:['search']},
      { title:'Merge Intervals', description:'Merge overlapping intervals', options:['Sort + sweep','Dynamic prog','Graph','Stack'], answerIndex:0, difficulty:'medium', tags:['intervals']}
    ];
    await Question.insertMany(sample);
    res.json({ success:true, message:'seeded' });
  }catch(err){ res.status(500).json({ success:false, error: err.message }); }
});

app.get('/', (req,res)=> res.json({ success:true, message:'Placement Prep API' }));
app.listen(PORT, ()=> console.log(`Server running on port ${PORT}`));
