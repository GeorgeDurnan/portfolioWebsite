let humanScore = 0;
let computerScore = 0;
let currentRoundNumber = 1;

// Write your code below:
function generateTarget() {
    return Math.floor(Math.random() * 9)
}
function compareGuesses(user, cpu, target) {
    return getAbsoluteDistance(target, user) <= getAbsoluteDistance(target, cpu)
}
function updateScore(winner){
    if(winner === "human"){
        humanScore ++;
        return
    }
    computerScore ++;
}
function advanceRound(){
    currentRoundNumber ++;
}
function getAbsoluteDistance(num1, num2){
    return Math.abs(num1 - num2)
}
/*function getUserInput(){
    while(true){
        try{
            let input = prompt("What is your guess")
            if(input <= 9 && input >= 0){
                return input;
            }
        } catch {
            alert("not a valid input")
        }
        
    }


}
    
function playGame(humanGuess, cpuGuess){

const target = generateTarget();

if(compareGuesses(humanGuess,cpuGuess, target )){
    updateScore("human")
} else{
    updateScore()
}
advanceRound();
console.log(`HGS = ${humanGuess} CGS = ${cpuGuess} 
    human score is ${humanScore} and cpu score is ${computerScore} 
    the target was ${target} and round is ${currentRoundNumber}`)
}

for(i = 0; i < 15; i ++){
    playGame(getUserInput, generateTarget, generateTarget)
}
*/
