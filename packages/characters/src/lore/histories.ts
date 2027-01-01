import type { HeroId, HistoryChapter } from "./types";

/** The long story of each hero, in the order in which it happened. */
export const HERO_HISTORIES: Readonly<Record<HeroId, readonly HistoryChapter[]>> = {
  orun: [
    {
      title: "The question",
      text: "Before Verdara had a name, its jungle made no sound. No birds, no wind, no water. Orun was the first to wake in that silence, and the first who was not afraid of it. He put his hand on the oldest tree and asked what it wanted. That night, the forest spoke.",
    },
    {
      title: "The price of an answer",
      text: "The trees taught him which roots feed a village and which ones heal a fever. In return they asked for memory. Every life that is saved on Verdara is written into the gold lines on his skin, and so is every life that is not. He wears the mask so that his people do not have to see him count.",
    },
    {
      title: "The debt",
      text: "When the Fading reached the valleys, the trees went silent one after another. Orun cut a staff from the last branch of the oldest one and set a small sun into it. The forest remembers every debt. Now he travels from world to world to collect them.",
    },
  ],
  gorath: [
    {
      title: "Judged by fire",
      text: "On Agnis a crown is not inherited. Whoever wants to rule walks into the mountain, and the mountain decides. Most of them come back out. For those who ruled badly and would not step down, the mountain made Gorath.",
    },
    {
      title: "The sentence",
      text: "He rose out of the magma with an axe already in his hand. He has no throne, no guards and no opinion. He listens to the verdict, he walks, and it is over. He has never needed a second swing, and he has never been seen to enjoy the first.",
    },
    {
      title: "A cold forge",
      text: "Then the fires of Agnis began to die, and no king was guilty of it. There was nobody to punish. For the first time the executioner had to keep something alive. The crack in his chest still burns as hot as the mountain. His people gather around it at night to stay warm.",
    },
  ],
  chhaya: [
    {
      title: "The first night",
      text: "Noctis was born without a sun, and its first people were terrified of the dark. So the dark took a shape they could talk to. She wore a veil, because they asked her to, and a crown like the moon, so that they would always find her.",
    },
    {
      title: "The queen nobody sees",
      text: "Chhaya has no palace and no portrait. Nobody has ever seen her arrive. Mothers on Noctis leave a chair empty at the table and a lamp unlit beside it. In the morning there is bread where there was none, and the children who had nightmares cannot remember them.",
    },
    {
      title: "When the stars went out",
      text: "Other worlds say that she is the one who puts out the stars. She has never denied it. The truth is that she is counting the ones that are left. When another world takes light from Noctis, she goes to take it back, with two sickles, one chain, and no footsteps.",
    },
  ],
  kankal: [
    {
      title: "The king who loved the sun",
      text: "He made Kharun green. He dug the canals and planted the gardens, and every morning he climbed the highest tower to greet the sun. When he died, his people could not bear to send him into the dark alone. They forged a small sun of gold and buried it with him.",
    },
    {
      title: "A thousand years",
      text: "The gardens turned to sand. The canals filled. New cities were built on top of the old one, and then those fell too. Under all of it the little sun kept burning, and it kept an old king warm. Kings do not die. They wait.",
    },
    {
      title: "The last sunrise",
      text: "The day the last well ran dry, the ground opened. What climbed out was bone and torn cloth, with a sun in its blade. The children ran. The oldest woman in the city did not. She knelt, because she had seen that face on the coins. He asked her only one thing: who is hungry?",
    },
  ],
  raktima: [
    {
      title: "The saint of small promises",
      text: "On Raktis, blood that is given freely turns into crystal. Raktima was a healer, and she gave hers to anyone who asked. All she wanted in return was a promise: to come back, to be kind, to put down the sword. They always promised.",
    },
    {
      title: "The crown",
      text: "The first promise that was broken left a splinter above her eye. The second grew beside it. By the end of the war there was a whole crown, red and sharp, and she could no longer take it off. Every thorn in it was a promise somebody broke. She remembers all of them by name.",
    },
    {
      title: "Crimson",
      text: "She still heals the sick of Raktis, every evening, with the same careful hands. But when another world comes to take what little they have, she asks for no promises any more. She lets the crystal grow along two long chains, and she goes out to meet them.",
    },
  ],
  himani: [
    {
      title: "The queen at the door",
      text: "In the worst winter of Himara, the glacier moved toward the last city. Soldiers could not stop it, and prayers did not slow it down. So the queen went out alone, closed the gate behind her, and walked into the ice to speak to it.",
    },
    {
      title: "Its voice",
      text: "She was gone for three days. On the fourth morning the glacier stood still, and a woman with white hair walked out of it. She had the queen's face and the ice's patience. Snow has fallen wherever she looks ever since. She has never told anybody who won the argument.",
    },
    {
      title: "An honest winter",
      text: "Her people are not afraid of her. Winter is not cruel, it is honest: it tells you exactly how much wood you have left. Himani has counted what is left on Himara. It is not enough. So she drew a sword out of the glacier and began to walk toward the dawn.",
    },
  ],
  timir: [
    {
      title: "The door",
      text: "Between all planets there is a black world with a door in it. Nobody remembers who built the door, only that it must not be opened. A warden was chosen to stand in front of it. His name was Timir, and he was told that it would only be for one night.",
    },
    {
      title: "The long watch",
      text: "Nobody came to relieve him. He looked into the dark for so long that it took his place. What is left is the armor, a broken ring, and one line of light where a face used to be. It does not sleep, it does not speak, and it still remembers how to fight.",
    },
    {
      title: "What the dark is afraid of",
      text: "When the Fading began, people said that somebody must have opened the door. They went to Umbra to look. It was still closed, and the warden was still standing there. But he had turned around. He no longer looks at the door. He looks at us.",
    },
  ],
  aurelia: [
    {
      title: "A prayer for mercy",
      text: "The islands of Celestia were sinking, and its people did what they had always done. They looked up and prayed for mercy. Something above the clouds heard them. It broke its halo, folded its four wings, and let itself fall.",
    },
    {
      title: "The fall",
      text: "She fell for nine days. Every night of it, the sky was as bright as noon. Where she landed, the island stopped sinking. People ran to thank her and found no face under the hood, only light. She asked them what mercy was. They gave her many different answers.",
    },
    {
      title: "Not decided yet",
      text: "Aurelia fights for Celestia, and she fights without anger. Before each battle she offers her opponent the chance to go home. Nobody knows what she will do when the islands are safe. She was sent to bring mercy. She has not decided yet whether that is the same thing as staying.",
    },
  ],
  kallista: [
    {
      title: "The girl on the roof",
      text: "In the cities of Vajra, everybody goes inside when the storm comes. Kallista went up. As a child she stood on the highest roof with a bronze pole and shouted at the sky. One night the sky answered. She caught the bolt, and she did not let go.",
    },
    {
      title: "The spear",
      text: "She wears that first bolt as her crest. The smiths of Vajra built a spear around the second one. Since then no lightning has hit a house in her city, because she is always faster. Children count the seconds between the flash and the thunder. Then they count how often she laughs.",
    },
    {
      title: "Silence above the city",
      text: "Now there are nights without any lightning at all, and the lamps of Vajra stay dark. Kallista sits on the roof and listens. Somewhere another world is taking her storm. So she throws the spear at the horizon, and follows it.",
    },
  ],
  vesper: [
    {
      title: "Ten thousand bells",
      text: "Sanctum was built so that nobody would ever be lost. Ten thousand bells rang through the mist, each with its own note, and travelers from every world could follow them home. Vesper was the youngest of the sisters. She polished the smallest one.",
    },
    {
      title: "The last bell",
      text: "One after another the bells fell silent, and one after another the sisters left. When the last bell rang, everybody was gone. It was too heavy for its tower by then. So she took it down, put it on a long handle, and carried it.",
    },
    {
      title: "Kneel or run",
      text: "She walks through the empty halls and rings it once every evening, in case somebody still needs to hear it. Some who came to rob Sanctum heard it too. They say that it sounds like forgiveness from far away. From close by, it sounds like the end.",
    },
  ],
};
