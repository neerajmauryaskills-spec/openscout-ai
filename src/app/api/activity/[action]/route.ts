import { actions } from "../../../signals";

export async function POST(request: Request, context: {params:Promise<{action:string}>}) {
  const {action} = await context.params;
  if (!actions.some(name=>name===action) || request.headers.get("X-OpenScout-Action")!=="1" ||
      request.headers.get("origin")!==new URL(request.url).protocol+"//"+request.headers.get("host")) {
    return new Response(null,{status:400});
  }
  // Only a fixed event name reaches the application log. Never log headers or payloads.
  console.info("openscout.activity", action);
  return new Response(null,{status:204});
}
