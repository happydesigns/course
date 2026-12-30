export default defineAppConfig({
  ui: {
    prose: {
      codeIcon: {
        sh: "i-vscode-icons:file-type-shell",
        txt: "i-vscode-icons:file-type-text",
        abap: "i-material-icon-theme:abap",
        bdef: "i-material-icon-theme:abap",
        asddls: "i-material-icon-theme:cds",
        asddlx: "i-material-icon-theme:cds"
      }
    }
  },
  idStudio: {
    templates: {
      course: {
        label: 'Course',
        description: 'The Course catalog, reader, lessons, checkpoints and code workspace.',
        route: '/courses',
        routePrefix: '/courses',
        owner: '@happydesigns/course-nuxt',
      }
    }
  }
});
