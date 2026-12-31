import { guideRoutes } from "../../guide-view";

const routes = guideRoutes("alternatives");
export const generateStaticParams = routes.params;
export const generateMetadata = routes.metadata;
export default routes.Page;
