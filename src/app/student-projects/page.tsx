import { ToolPage } from "../toolkit";
import { metadataFor } from "../site";
import { Projects } from "./projects";
export const metadata = metadataFor("/student-projects");
export default function Page() {
  return <ToolPage path="/student-projects">
    <p>Pick a project you can explain in an interview. Use the linked repositories as references, credit their authors and build your own extension.</p>
    <Projects/>
  </ToolPage>;
}
