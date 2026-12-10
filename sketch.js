let aquarium;

async function setup() {
  aquarium = await loadImage("https://raw.githubusercontent.com/NotBradBrad/Project-3-Final---Bradley-Lowe/main/assets/Aquarium.jpg");

  createCanvas(800, 800 * aquarium.height / aquarium.width);
}

function draw() {
  background(0);

  if (aquarium) {
    image(aquarium, 0, 0, width, height);
  }
}
