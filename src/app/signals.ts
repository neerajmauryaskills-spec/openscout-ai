export const actions = ["search","github","return","save","share","download"] as const;
export function recordAction(action: typeof actions[number]) {
  if (navigator.doNotTrack === "1" || ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)) return;
  void fetch("/api/activity/"+action, {
    method:"POST", keepalive:true, credentials:"omit", referrerPolicy:"no-referrer",
    headers:{"X-OpenScout-Action":"1"}
  }).catch(()=>{});
}
