-- Starter quests (pool of 11 daily quests + weekly + milestones) and achievements for CodeArena.
-- Safe to run multiple times: updates definitions by code without touching users or submissions.

BEGIN;

INSERT INTO quests (code, title, description, quest_type, metric_type, target_count, xp_reward, reward_label, is_active)
VALUES
(
    'daily_challenge',
    'Complete Today''s Daily Challenge',
    'Solve today''s featured Daily Challenge problem before midnight IST.',
    'Daily',
    'daily_challenge_solved',
    1,
    40,
    '+40 XP',
    TRUE
),
(
    'daily_easy_1',
    'Solve 1 New Easy Problem',
    'Get an Accepted verdict on an Easy Practice problem you have not solved before today.',
    'Daily',
    'daily_new_easy_solve',
    1,
    20,
    '+20 XP',
    TRUE
),
(
    'daily_easy_arrays',
    'Easy Arrays or Searching Solve',
    'Solve a new Easy Arrays or Searching problem in Practice today.',
    'Daily',
    'daily_new_easy_arrays_search',
    1,
    20,
    '+20 XP',
    TRUE
),
(
    'daily_easy_strings',
    'Easy Strings or Stack Solve',
    'Solve a new Easy Strings or Stack & Queue problem in Practice today.',
    'Daily',
    'daily_new_easy_strings_stack',
    1,
    20,
    '+20 XP',
    TRUE
),
(
    'daily_easy_dp_tree',
    'Easy DP, Tree, or List Solve',
    'Solve a new Easy Dynamic Programming, Trees, or Linked List problem today.',
    'Daily',
    'daily_new_easy_dp_tree_list',
    1,
    20,
    '+20 XP',
    TRUE
),
(
    'daily_easy_clean',
    'First-Try Easy Accepted',
    'Solve a new Easy Practice problem today on your first submission.',
    'Daily',
    'daily_new_easy_first_try',
    1,
    20,
    '+20 XP',
    TRUE
),
(
    'daily_battle_submit',
    'Battle Arena Submission',
    'Submit a solution in a live Battle Room today (joining and leaving does not count).',
    'Daily',
    'daily_battle_submissions',
    1,
    30,
    '+30 XP',
    TRUE
),
(
    'daily_coop_submit',
    'Co-op Coding Submission',
    'Collaborate and submit a solution in a live Co-op Battle Room today.',
    'Daily',
    'daily_coop_submissions',
    1,
    30,
    '+30 XP',
    TRUE
),
(
    'daily_community_post',
    'Share a Community Post',
    'Publish a Discussion, Question, or Achievement post in Community today.',
    'Daily',
    'daily_community_posts',
    1,
    30,
    '+30 XP',
    TRUE
),
(
    'daily_community_comment',
    'Help a Fellow Coder',
    'Post a reply comment on any Community post today.',
    'Daily',
    'daily_community_comments',
    1,
    30,
    '+30 XP',
    TRUE
),
(
    'daily_community_engage',
    'Community Engagement',
    'Interact with 2 Community posts (likes or comments) today.',
    'Daily',
    'daily_community_likes_or_comments',
    2,
    30,
    '+30 XP',
    TRUE
),
(
    'weekly_solve_5',
    'Solve 5 Problems This Week',
    'Solve 5 distinct Practice problems during the current week (IST).',
    'Weekly',
    'weekly_accepted_practice',
    5,
    200,
    '+200 XP',
    TRUE
),
(
    'weekly_battle_1',
    'Weekly Battle Submission',
    'Submit at least 1 solution inside a live Battle Room this week.',
    'Weekly',
    'weekly_battle_submissions',
    1,
    150,
    '+150 XP',
    TRUE
),
(
    'weekly_streak_3',
    'Maintain a 3-Day Streak',
    'Keep an active coding streak of at least 3 days.',
    'Weekly',
    'current_streak',
    3,
    180,
    '+180 XP',
    TRUE
),
(
    'milestone_quests_2',
    'Quest Starter',
    'Claim rewards for 2 quests across Daily or Weekly challenges.',
    'Milestone',
    'quests_claimed',
    2,
    150,
    '+150 XP · Quest Starter',
    TRUE
),
(
    'milestone_quests_4',
    'Quest Explorer',
    'Claim rewards for 4 quests to prove your consistency.',
    'Milestone',
    'quests_claimed',
    4,
    300,
    '+300 XP · Explorer',
    TRUE
),
(
    'milestone_quests_6',
    'Arena Regular',
    'Claim rewards for 6 quests to unlock the Arena Regular milestone.',
    'Milestone',
    'quests_claimed',
    6,
    500,
    '+500 XP · Arena Regular',
    TRUE
)
ON CONFLICT (code) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    quest_type = EXCLUDED.quest_type,
    metric_type = EXCLUDED.metric_type,
    target_count = EXCLUDED.target_count,
    xp_reward = EXCLUDED.xp_reward,
    reward_label = EXCLUDED.reward_label,
    is_active = EXCLUDED.is_active;

UPDATE quests SET is_active = FALSE WHERE code IN ('daily_solve_1', 'daily_submit_3');
;
INSERT INTO achievements (code, title, description, category, target_value, xp_reward)
VALUES
(
    'ach_first_solve',
    'First Blood',
    'Solve your first Practice problem with an Accepted verdict.',
    'Practice',
    1,
    50
),
(
    'ach_solver_5',
    'Problem Solver',
    'Solve 5 distinct Practice problems.',
    'Practice',
    5,
    150
),
(
    'ach_streak_3',
    'On Fire',
    'Reach a 3-day coding streak in IST.',
    'Streak',
    3,
    100
),
(
    'ach_streak_7',
    'Unstoppable',
    'Reach a 7-day coding streak in IST.',
    'Streak',
    7,
    250
),
(
    'ach_battle_1',
    'Arena Challenger',
    'Submit a solution in a live Battle Room.',
    'Battle',
    1,
    100
),
(
    'ach_contest_1',
    'Contest Competitor',
    'Submit a solution in a live Contest.',
    'Contest',
    1,
    100
)
ON CONFLICT (code) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    category = EXCLUDED.category,
    target_value = EXCLUDED.target_value,
    xp_reward = EXCLUDED.xp_reward;

COMMIT;
