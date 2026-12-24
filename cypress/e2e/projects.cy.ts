describe('TeamBoard', () => {
  function logIn(email: string) {
    cy.visit('/login')
    cy.get('#email').type(email)
    cy.get('#password').type('password123')
    cy.contains('button', 'Log in').click()
    cy.url().should('include', '/projects')
  }

  it('lets a manager create a project, add a task, and delete the project', () => {
    const projectName = `E2E project ${Date.now()}`

    logIn('manager@example.com')

    // Create a project
    cy.contains('button', 'New project').click()
    cy.get('#name').type(projectName)
    cy.get('#description').type('Created by Cypress')
    cy.contains('button', 'Save').click()

    // Find it with the search box and open it
    cy.get('input[type="search"]').type(projectName)
    cy.contains(projectName).click()
    cy.url().should('match', /\/projects\/\d+$/)

    // Add a task
    cy.contains('button', 'New task').click()
    cy.get('#title').type('Write the Cypress test')
    cy.contains('button', 'Save').click()
    cy.contains('Write the Cypress test').should('be.visible')

    // Clean up: delete the project (Cypress accepts the confirm dialog automatically)
    cy.contains('button', 'Delete').click()
    cy.url().should('match', /\/projects$/)
  })

  it('does not show management buttons to a member', () => {
    logIn('member@example.com')

    cy.contains('Page 1 of').should('be.visible') // wait until the list has loaded
    cy.contains('button', 'New project').should('not.exist')
  })
})