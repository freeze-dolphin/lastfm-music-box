require("dotenv").config();
const Octokit = require("@octokit/rest");
const fetch = require("node-fetch");

const {
  GIST_ID: gistId,
  GH_TOKEN: githubToken,
  LASTFM_KEY: lfmAPI,
  LFMUSERNAME: user,
} = process.env;

const octokit = new Octokit({
  auth: `token ${githubToken}`,
});

const API_BASE =
  "http://ws.audioscrobbler.com/2.0/?method=user.gettoptracks&format=json&period=7day&limit=10&";

async function main() {
  const username = user;
  const gistID = gistId;
  const lfm = lfmAPI;

  if (!lfm || !username || !gistID || !githubToken)
    throw new Error(
      "Please check your environment variables, as you are missing one."
    );
  const API = `${API_BASE}user=${username}&api_key=${lfm}`;

  const data = await fetch(API);
  const json = await data.json();

  let gist;
  try {
    gist = await octokit.gists.get({
      gist_id: gistID,
    });
  } catch (error) {
    console.error(`music-box ran into an issue getting your Gist:\n${error}`);
  }

  const numTracks = Math.min(5, json.toptracks.track.length);

  const medals = ["🥇", "🥈", "🥉", "🏅", "🏅"];
  const lines = [];
  for (let i = 0; i < numTracks; i++) {
    const track = json.toptracks.track[i];
    lines.push(`${medals[i]} ${track.name} - ${track.artist.name}`);
  }

  try {
    // Get original filename to update that same file
    const filename = Object.keys(gist.data.files)[0];
    await octokit.gists.update({
      gist_id: gistID,
      files: {
        [filename]: {
          filename: `🎵 My last week in music`,
          content: lines.join("\n"),
        },
      },
    });
  } catch (error) {
    console.error(`Unable to update gist\n${error}`);
  }
}

async function updateGist() {
  let gist;
  try {
    gist = await octokit.gists.get({
      gist_id: gistID,
    });
  } catch (error) {
    console.error(`music-box ran into an issue:\n${error}`);
  }
}

(async () => {
  await main();
})();

