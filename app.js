

const container = document.querySelector('.balloons-container');
const colors = ['red','blue','green','yellow','purple'];
const popSound = new Audio('mixkit-ballon-blows-up-3071.wav');
let score = 0;
let missedCount = 0;
let gameEnd = false;
const scoreBoard = document.getElementById('score');
const gameOver = document.getElementById('game-over');
let emotion = null;

const emotionSpan = document.getElementById('emotion');
setInterval(() => {
    emotionSpan.textContent = emotion || "None";
}, 100);


function createBalloon(){

if(gameEnd) return;
 const balloon = document.createElement('div');
 balloon.classList.add('balloon');

 const color = colors[Math.floor(Math.random()* colors.length)];
 balloon.classList.add(color);

 balloon.style.left = `${Math.random()* 90 +5}%`;

 balloon.style.animation = 'floatUp 5s linear forwards';


 balloon.addEventListener('click',function(){

    if(gameEnd || !faceDetected){
        return;
    }

    score +=1;
    missedCount=0;
    scoreBoard.textContent = score;

 
    popSound.currentTime =0;
    popSound.play();


    this.classList.add('pop');
    setTimeout(()=>{
        this.remove();

    },200);

   

});

// Adjust animation speed and size based on emotion
let floatDuration = 5;   
let balloonSize = 80;    

switch(emotion){
    case "happy":
        floatDuration = 3;   // balloons move faster
        balloonSize = 60;    // smaller balloons
        break;
    case "sad":
        floatDuration = 7;   // balloons move slower
        balloonSize = 100;   // bigger balloons
        break;
    case "angry":
        floatDuration = 5;
        balloonSize = 80;
        break;
    case "surprised":
        floatDuration = 2;
        balloonSize = 50;
        break;
    default:
        floatDuration = 5;
        balloonSize = 80;
}

balloon.style.height = `${balloonSize}px`;
balloon.style.width = `${balloonSize*0.75}px`; // maintain ratio
balloon.style.animation = `floatUp ${floatDuration}s linear forwards`;


// Track mouse position
let mouseX = 0;
let mouseY = 0;

document.addEventListener('mousemove', function(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

// Keyboard listener
document.addEventListener('keydown', function(e) {
    if(gameEnd || !faceDetected) return;

    // Only for Enter or Space
    if(e.key !== "Enter" && e.key !== " ") return;

    // Get the element under the mouse
    const elem = document.elementFromPoint(mouseX, mouseY);

    // Check if it's a balloon
    if(!elem || !elem.classList.contains('balloon')) return;

    // Balloon pop logic
    score += 1;
    missedCount = 0;
    scoreBoard.textContent = score;

    popSound.currentTime = 0;
    popSound.play();

    elem.classList.add('pop');
    setTimeout(() => elem.remove(), 200);
});



container.appendChild(balloon);
setTimeout(()=>{
 if(container.contains(balloon) && !balloon.classList.contains('pop')){
    balloon.remove();
    missedCount++;
        if(missedCount >=5){
            endGame();
        }
    }
},5000);

}

function endGame(){
    gameEnd=true;
    gameOver.style.display='block';
    clearInterval(balloonInterval);
    gameOver.style.display = 'block';
}

let balloonInterval = setInterval(createBalloon,1000);
Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri('./models'),
    faceapi.nets.faceExpressionNet.loadFromUri('./models')
]).then(startWebcam);

function startWebcam(){
    const video = document.getElementById('web_cam');
    navigator.mediaDevices.getUserMedia({video:true})
    .then(stream => {
        console.log("Webcam stream started");
        video.srcObject = stream;
        video.play();
        detectFaceLoop(video);
    })
    .catch(err=>{
        console.error("some error",err)
    });
 
}


let faceDetected = false;
 
function detectFaceLoop(video){
    const options = new faceapi.TinyFaceDetectorOptions();

    setInterval(async() => {
        const result = await faceapi.detectSingleFace(video,options).withFaceExpressions();
        if(result){
            faceDetected = true;
            const expressions = result.expressions;
            emotion = Object.keys(expressions).reduce((a,b) => expressions[a] > expressions[b] ? a:b);

        } else{
            faceDetected = false;
            emotion = null;
        }
    },300);
}


setInterval(() => {
    console.log('Face detected:', faceDetected);
}, 1000);


