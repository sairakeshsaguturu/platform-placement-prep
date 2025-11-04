const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/placement-prep';
mongoose.connect(MONGODB_URI, { useNewUrlParser:true, useUnifiedTopology:true })
  .then(()=> seed())
  .catch(err=> console.error(err));

const questionSchema = new mongoose.Schema({
  title:String, description:String, options:[String], answerIndex:Number, difficulty:String, tags:[String]
});
const Question = mongoose.model('Question', questionSchema);

async function seed(){
  await Question.deleteMany({});
  const sample = [
    { title:'Two Sum', description:'Find two numbers that add up to target', options:['Use map','Brute force','Sort+two pointers','DP'], answerIndex:0, difficulty:'easy', tags:['array']},
    { title:'Reverse Linked List', description:'Reverse a singly linked list', options:['Iterative','Recursive','Using stack','Cannot'], answerIndex:0, difficulty:'easy', tags:['linkedlist']},
    { title:'LIS', description:'Find LIS length', options:['DP O(n^2)','Patience sorting O(n log n)','Binary search','Greedy'], answerIndex:1, difficulty:'hard', tags:['dp']},
    { title:'Binary Search', description:'Search in sorted array', options:['Linear scan','Binary search','Hashmap','Two pointers'], answerIndex:1, difficulty:'easy', tags:['search']},
    { title:'Merge Intervals', description:'Merge overlapping intervals', options:['Sort + sweep','Dynamic prog','Graph','Stack'], answerIndex:0, difficulty:'medium', tags:['intervals']}
  ];
  await Question.insertMany(sample);
  console.log('seeded');
  process.exit(0);
}
