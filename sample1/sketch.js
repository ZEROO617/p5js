let handPose;
let video;
let hands = [];

let fixedRects = [];

let lastCreateTime = 0; // 마지막 사각형 생성 시간
let cooldown = 100;     // 0.1초 (100ms)

function preload() {
  handPose = ml5.handPose();
}

function setup() {

  createCanvas(640,480);

  video = createCapture(VIDEO);
  video.size(640,480);
  video.hide();

  handPose.detectStart(video, gotHands);
}

function draw() {

  image(video,0,0,width,height);

  if(hands.length > 0){

    let hand = hands[0];

    // 손가락 포인트 표시
    for(let j=0;j<hand.keypoints.length;j++){

      let keypoint = hand.keypoints[j];

      fill(0,255,0);
      noStroke();
      circle(keypoint.x,keypoint.y,10);

    }

    drawLine(4,8);

    checkGestureAndCreateRect(hand);

  }

  drawFixedRects();

}

function gotHands(results){
  hands = results;
}


// 두 점 사이 선
function drawLine(a,b){

  let hand = hands[0];

  let x1 = hand.keypoints[a].x;
  let y1 = hand.keypoints[a].y;

  let x2 = hand.keypoints[b].x;
  let y2 = hand.keypoints[b].y;

  stroke(255,0,0);
  strokeWeight(4);

  line(x1,y1,x2,y2);

}


// 제스처 검사
function checkGestureAndCreateRect(hand){

  let p1 = hand.keypoints[1];
  let p20 = hand.keypoints[20];

  let d = dist(p1.x,p1.y,p20.x,p20.y);

  // 조건 + 쿨타임 체크
  if(d < 50 && millis() - lastCreateTime > cooldown){

    createRectangleFromFinger(hand);

    lastCreateTime = millis();

  }

}


// 사각형 생성
function createRectangleFromFinger(hand){

  let pA = hand.keypoints[4];
  let pB = hand.keypoints[8];

  let x1 = pA.x;
  let y1 = pA.y;

  let x2 = pB.x;
  let y2 = pB.y;

  let dx = x2-x1;
  let dy = y2-y1;

  let len = sqrt(dx*dx + dy*dy);

  let nx = -dy/len;
  let ny = dx/len;

  let h = len;

  let x3 = x2 + nx*h;
  let y3 = y2 + ny*h;

  let x4 = x1 + nx*h;
  let y4 = y1 + ny*h;

  fixedRects.push([x1,y1,x2,y2,x3,y3,x4,y4]);

}


// 저장된 사각형 출력
function drawFixedRects(){

  stroke(255,0,0);
  strokeWeight(3);
  noFill();

  for(let r of fixedRects){

    quad(
      r[0],r[1],
      r[2],r[3],
      r[4],r[5],
      r[6],r[7]
    );

  }

}