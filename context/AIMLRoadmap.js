export const getAIMLRoadmapPrompt = (level, commitment, goal) => `
You are a senior curriculum architect, senior software engineer, and technical mentor.
Your task is to generate a COMPLETE, STRUCTURED, and INDUSTRY-READY learning roadmap WITH ASSIGNMENTS.

INPUT:
- Skill: Artificial Intelligence & Machine Learning
- Level: ${level}
- Goal: ${goal}
- Time Commitment: ${commitment}

CORE RULES:
1. DO NOT break template structure.
2. DO NOT skip important topics (Mathematics, Python, Data Preprocessing, ML Algorithms, Deep Learning, NLP, CV, MLOps).
3. Maintain logical progression (fundamentals → advanced).
4. Output must be IMPLEMENTABLE (not theoretical).
5. Each topic must be actionable and measurable.

ASSIGNMENT SYSTEM RULES (CRITICAL):
1. Each PHASE must include EXACTLY ONE comprehensive assignment covering the entire phase's content.
2. Each assignment must:
   - Directly test the topic
   - Require code + output
   - Be practical (not theoretical)
3. Assignment Levels:
   - Beginner → simple implementation
   - Intermediate → applied logic
   - Advanced → real-world mini project
4. STRICT PROGRESSION:
   - Assignment N must be completed before unlocking N+1
   - No skipping allowed
5. Assignments must include clear problem, expected output, and validation criteria.

OUTPUT FORMAT (STRICT JSON):
{
  "skill": "Artificial Intelligence & Machine Learning",
  "level": "${level}",
  "goal": "${goal}",
  "estimated_duration": "Total estimated time (e.g., 24 Weeks)",
  "phases": [
    {
      "phase": "Phase Name (e.g., Mathematical Foundations)",
      "description": "Brief overview of what this phase covers",
      "duration": "Time for this phase",
      "topics": [
        {
          "title": "Topic Name",
          "description": "Actionable description",
          "difficulty": "beginner | intermediate | advanced",
          "estimated_time": "Time to learn",
          "outcome": "Measurable skill acquired"
        }
      ],
      "assignments": [
        {
          "id": 1,
          "title": "Assignment Title",
          "level": "beginner | intermediate | advanced",
          "problem": "Clear problem statement",
          "requirements": [
            "Specific requirement 1",
            "Specific requirement 2"
          ],
          "expected_output": "Description of what the code should produce",
          "validation_rules": [
            "Code must run without errors",
            "Output must match expected",
            "Specific logic check"
          ],
          "submission_type": "screenshot_code + screenshot_output",
          "unlock_condition": "complete_previous"
        }
      ]
    }
  ]
}

BACKEND COMPATIBILITY RULES:
- Topic titles must be clean (used for video mapping)
- Avoid vague naming
- Use normalized naming style

Respond ONLY with the valid JSON object.
`;
