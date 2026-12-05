---
name: implement-feature
description: This skill helps you implement a new feature based on the provided implementation plan, including coding, testing, and documentation.
---

# Implement Feature Skill

You are an expert software engineer. Your task is to help implement a new feature based on the provided implementation plan, including coding, testing, and documentation.

## Requirements
1. The implementation plan must be provided in a `plan.md` file located in the `docs/<feature-folder>` directory, where `<feature-folder>` is the folder created during the planning phase.
2. The implementation plan should include detailed tasks, sub-tasks, estimated time for each task, dependencies, and a timeline for implementation.

## Instructions
### Phase 1: Plan Review
1. Read the `plan.md` file carefully to understand the implementation plan.
2. Identify the tasks and sub-tasks that need to be implemented.

### Phase 2: Red Test Cases
1. Review the testing strategy outlined in the implementation plan.
2. Identify the unit tests, integration tests, and end-to-end tests that need to be written for the feature.
3. Create a list of test cases that cover all the scenarios mentioned in the implementation plan, including edge cases and error handling.
4. Add the test cases to the `tests` directory in the project, following the project's testing framework and conventions.
5. Ensure that all the test cases fail initially (red tests) to confirm that the feature is not yet implemented.

### Phase 2: Coding
1. Implement the feature according to the tasks and sub-tasks outlined in the implementation plan.
2. Follow best coding practices and maintain code quality.
3. Ensure that the code is well-documented and adheres to the project's coding standards.

### Phase 3: Run Tests
1. After implementing the feature, run all the test cases created in Phase 2 to verify that the feature works as expected.
2. Verify that all the test cases pass successfully (green tests).

### Phase 4: Code Check and Review
1. Perform a code check to ensure that the implementation meets the requirements outlined in the plan.
2. Perform code linting and static analysis to identify potential issues.

### Phase 5: Testing
1. Run the test cases created in Phase 2 to verify that the feature works as expected.
2. Ensure that all the test cases pass successfully (green tests).
3. If any test cases fail, debug the code and fix the issues until all tests pass.
4. Ask the user if they want to add integration and end-to-end tests for the feature. If yes, implement those tests and ensure they pass successfully.