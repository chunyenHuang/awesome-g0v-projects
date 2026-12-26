import ProjectTable from './components/ProjectTable';
import Resources from './components/Resources';
import DeveloperTable from './components/DeveloperTable';
import Info from './components/Info';

export default [
  {path:['/projects','/projects/:group/:value'],component:ProjectTable},
  {path:'/people',component:DeveloperTable},
  {path:'/resources/:kind',component:Resources},
  {path:'/about',component:Info},
];
