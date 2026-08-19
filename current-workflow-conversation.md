# Current Workflow Conversation

## Project

**Web-Based Academic Assistance and Tutor Reservation System for Mindanao State University Students**

## User Request

Create a detailed workflow for the tutoring system based on Chapters 1, 2, and 3, using the swimlane format shown in the provided reference image.

## Clarification

The requested diagram should show the **current manual workflow**, not the proposed computerized system workflow.

## Current Manual Workflow

The current process involves three participants:

- Student
- Staff / Secretary
- Tutor / Academic Assistant

### Process

1. The student experiences an academic concern.
2. The student goes to the Student Affairs or academic assistance office.
3. The staff member asks about the student's academic concern.
4. The student explains the concern and provides personal information.
5. The staff member manually records the student's information on a form.
6. The student identifies a preferred subject or tutor.
7. The staff member checks whether an appropriate tutor is available.
8. If no tutor is available, the student is placed on a waiting list.
9. If a tutor is available, the staff member assigns a queue number.
10. The student waits until the queue number is called.
11. The staff member calls the student for consultation.
12. The tutor receives the student's information.
13. The tutor conducts the consultation or tutoring session.
14. The tutor provides academic assistance.
15. The process ends after the consultation is completed.

## Swimlane Workflow

```mermaid
flowchart LR
    Start((Start))

    subgraph Student["Student"]
        S1[Student experiences an academic concern]
        S2[Goes to the Student Affairs or academic assistance office]
        S3[States the academic concern]
        S4[Provides personal information]
        S5[Identifies preferred subject or tutor]
        S6[Waits for the assigned queue number]
        S7[Student is called for consultation]
        S8[Participates in tutoring or consultation]
        End((End))
    end

    subgraph Staff["Staff / Secretary"]
        A1[Asks about the student's academic concern]
        A2[Writes student information on a manual form]
        A3{Is a tutor available?}
        A4[Assigns a queue number]
        A5[Places student on the waiting list]
        A6[Calls or informs the student when it is their turn]
    end

    subgraph Tutor["Tutor / Academic Assistant"]
        T1[Receives student information]
        T2[Conducts consultation or tutoring session]
        T3[Provides academic assistance]
    end

    Start --> S1 --> S2 --> A1
    A1 --> S3 --> S4 --> S5 --> A2
    A2 --> A3
    A3 -- No --> A5 --> S6
    A5 --> A3
    A3 -- Yes --> A4 --> S6
    S6 --> A6 --> S7
    S7 --> T1 --> T2 --> T3 --> S8 --> End
```

## Suggested Figure Caption

**Figure 2.X Current Manual Workflow of the Academic Assistance Process at Mindanao State University**

## Related Diagram File

The existing diagram source is available at [current-workflow.svg](current-workflow.svg).
