import { guideRoutes } from "../../guide-view";

const routes = guideRoutes("compare");
export const generateStaticParams = routes.params;
export const generateMetadata = routes.metadata;
export default routes.Page;
