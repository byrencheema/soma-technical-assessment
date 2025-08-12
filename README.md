## Soma Capital Technical Assessment

This is a technical assessment as part of the interview process for Soma Capital.

> [!IMPORTANT]  
> You will need a Pexels API key to complete the technical assessment portion of the application. You can sign up for a free API key at https://www.pexels.com/api/  

To begin, clone this repository to your local machine.

## Development

This is a [NextJS](https://nextjs.org) app, with a SQLite based backend, intended to be run with the LTS version of Node.

To run the development server:

```bash
npm i
npm run dev
```

## Task:

Modify the code to add support for due dates, image previews, and task dependencies.

### Part 1: Due Dates 

When a new task is created, users should be able to set a due date.

When showing the task list is shown, it must display the due date, and if the date is past the current time, the due date should be in red.

### Part 2: Image Generation 

When a todo is created, search for and display a relevant image to visualize the task to be done. 

To do this, make a request to the [Pexels API](https://www.pexels.com/api/) using the task description as a search query. Display the returned image to the user within the appropriate todo item. While the image is being loaded, indicate a loading state.

You will need to sign up for a free Pexels API key to make the fetch request. 

### Part 3: Task Dependencies

Implement a task dependency system that allows tasks to depend on other tasks. The system must:

1. Allow tasks to have multiple dependencies
2. Prevent circular dependencies
3. Show the critical path
4. Calculate the earliest possible start date for each task based on its dependencies
5. Visualize the dependency graph

## Submission:

1. Add a new "Solution" section to this README with a description and screenshot or recording of your solution. 
2. Push your changes to a public GitHub repository.
3. Submit a link to your repository in the application form.

Thanks for your time and effort. We'll be in touch soon!

## Solution

I have successfully implemented all three parts of the technical assessment:

### Part 1: Due Dates
- Added a date input field to the todo creation form
- Due dates are displayed next to each todo item
- Overdue dates are displayed in red text with bold styling
- The implementation handles null/empty due dates gracefully

### Part 2: Image Generation
- Integrated with Pexels API using the provided API key
- Images are fetched asynchronously after todo creation to avoid blocking the UI
- Each todo displays a thumbnail image (64x64) related to its title
- Loading state is shown while images are being fetched
- Failed image loads are handled gracefully with the image being hidden

### Part 3: Task Dependencies
- Implemented a full dependency management system with:
  - **Circular dependency prevention**: The system prevents creating dependencies that would result in cycles
  - **Dependency UI**: Each todo has a dropdown to add dependencies and shows current dependencies
  - **Bidirectional tracking**: Shows both dependencies and dependent tasks
  - **Critical Path Analysis**: 
    - Calculates early start/finish and late start/finish for all tasks
    - Identifies the critical path (tasks with zero slack)
    - Shows project duration based on dependencies
    - Displays a comprehensive table with all timing calculations
    - Highlights critical tasks in red

### Technical Implementation Details:
- **Database**: Updated Prisma schema with self-referential many-to-many relation for dependencies
- **API**: Created RESTful endpoints for dependency management and critical path calculation
- **Frontend**: Built React components for dependency management and visualization
- **Algorithm**: Implemented Critical Path Method (CPM) with forward and backward pass calculations

### Key Features:
1. Clean, intuitive UI that extends the existing design
2. Real-time updates when dependencies are added/removed
3. Comprehensive error handling and validation
4. Performance optimized with async operations
5. Responsive design that works on various screen sizes
6. Updated text colors from grey to black for improved readability

The application now provides a complete project management solution with task scheduling, visual representation, and critical path analysis to help users understand which tasks are most important for project completion.

### Screenshot:
![Todo App with All Features](screenshots/main-view.png)
