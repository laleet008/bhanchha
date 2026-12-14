import { createHandlers } from '../lib/handlers';
import { handle } from '../lib/http';

export default handle(createHandlers().suggest);
