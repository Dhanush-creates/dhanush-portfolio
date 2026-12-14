export default async function handler(req, res) {
  if (!process.env.GITHUB_TOKEN) return res.status(204).end();
  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + process.env.GITHUB_TOKEN,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query:
          '{user(login:"Dhanush-creates"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount date}}}}}}',
      }),
    });
    const cal = (await response.json()).data.user.contributionsCollection
      .contributionCalendar;
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=21600, stale-while-revalidate=600",
    );
    res.json(cal);
  } catch {
    res.status(503).end();
  }
}
