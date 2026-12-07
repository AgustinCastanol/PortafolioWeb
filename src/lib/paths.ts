import { getProjects } from './projects';
import { withNext } from './sequence';

/** Static paths for case-study pages; the last project links back to the first. */
export const projectPaths = async () =>
  withNext(await getProjects()).map(({ item: project, next }) => ({
    params: { slug: project.id },
    props: { project, next },
  }));
