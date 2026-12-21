// Punctul de intrare workerd expune numai handlerul HTTP și clasele Durable Objects.
// Constantele și funcțiile auxiliare din index.js rămân importabile de testele Node.
export { default, ContorZilnic, AlarmeAuto } from './index.js';
export { ClubAuto } from './club.js';
