'use strict';
// ===================== Testseite Geländelaster: Platzhalter für Teile des Spiels, die es hier nicht gibt =====================
// Die Spiel-Dateien (world.js, vehicle.js, glbassets.js, haltung.js …) werden unverändert geladen und hängen sich an diese Namen.
window.TL_TESTORDNER=true;
// Diese Seite teilt sich den Browser-Speicher mit dem echten Spiel: hier wird nur gelesen, nie geschrieben
{const S=Storage.prototype;for(const n of ['setItem','removeItem','clear']){const q=S[n];S[n]=function(...a){if(this!==window.localStorage)return q.apply(this,a)}}}
var BOUNTY={},KK_SEX={},WK_SMALL={},yaw=0,pitch=-.1,started=true,ended=false,paused=false,time=0,harvestA=null,optWant=null,optKind=null,actTarget=null;
var PL={onFoot:true,x:0,z:0,crouch:false,moving:false,noise:0,speed:0,hr:0},joy={id:null,x:0,y:0},keys={},LODGE={in:false},SH={vehicles:['truck','laster'],extras:[],money:0},rifle={visible:false};
function isIsle(){return true}function lodgeDoorWorld(){return LASTER.G?LASTER.G.hofPlatz:{x:0,z:0}}function msg(t,d){LASTER.SEITE&&LASTER.SEITE.meldung(t,d)}
function hitAnimal(){}function bagIt(){}function revPanels(){}function showCard(){}function updateAnimals(){}function fire(){}
function clockText(){return ''}function tdHud(){}function tdNewDay(){}function tdTick(){}function tdLoad(){}function saveCollect(){return {}}function saveApply(){}function saveBegin(){}
function updatePirsch(dt){LASTER.SEITE&&LASTER.SEITE.gehen(dt)}function updateViewmodel(dt){LASTER.SEITE&&LASTER.SEITE.blick(dt)}
function updateInteract(){}function doAct(){}function closeShop(){}function buildWorld(){}function isleMiniPins(){}function mapRender(){}function mapW2S(){return [0,0]}function findActTarget(){}function updateAct(){}function lookDir(){return new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw))}
