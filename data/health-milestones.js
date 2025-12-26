// Health Milestones Data
// Based on medical research for smoking cessation recovery timeline

const healthMilestones = [
    {
        time: 20, // minutes
        unit: 'minutes',
        icon: '❤️',
        title: '20 Minutes',
        description: 'Heart rate and blood pressure drop to normal levels'
    },
    {
        time: 12, // hours
        unit: 'hours',
        icon: '🫁',
        title: '12 Hours',
        description: 'Carbon monoxide level in blood drops to normal'
    },
    {
        time: 24, // hours
        unit: 'hours',
        icon: '💪',
        title: '24 Hours',
        description: 'Risk of heart attack begins to decrease'
    },
    {
        time: 48, // hours
        unit: 'hours',
        icon: '👃',
        title: '48 Hours',
        description: 'Nerve endings start regrowing, smell and taste improve'
    },
    {
        time: 72, // hours
        unit: 'hours',
        icon: '🌬️',
        title: '3 Days',
        description: 'Breathing becomes easier, bronchial tubes relax'
    },
    {
        time: 2, // weeks
        unit: 'weeks',
        icon: '🏃',
        title: '2 Weeks',
        description: 'Circulation improves, walking becomes easier'
    },
    {
        time: 1, // month
        unit: 'months',
        icon: '🫀',
        title: '1 Month',
        description: 'Lung function begins to improve significantly'
    },
    {
        time: 3, // months
        unit: 'months',
        icon: '💨',
        title: '3 Months',
        description: 'Coughing and shortness of breath decrease'
    },
    {
        time: 9, // months
        unit: 'months',
        icon: '✨',
        title: '9 Months',
        description: 'Lung cilia regrow, reducing infection risk'
    },
    {
        time: 1, // year
        unit: 'years',
        icon: '🎉',
        title: '1 Year',
        description: 'Heart disease risk is cut in half'
    },
    {
        time: 5, // years
        unit: 'years',
        icon: '🧠',
        title: '5 Years',
        description: 'Stroke risk reduced to that of a non-smoker'
    },
    {
        time: 10, // years
        unit: 'years',
        icon: '🏆',
        title: '10 Years',
        description: 'Lung cancer risk drops to half that of a smoker'
    },
    {
        time: 15, // years
        unit: 'years',
        icon: '🌟',
        title: '15 Years',
        description: 'Heart disease risk same as someone who never smoked'
    }
];

// Helper function to check if milestone is achieved
function isMilestoneAchieved(milestone, quitDate) {
    const now = new Date();
    const quit = new Date(quitDate);
    const timeDiff = now - quit;
    
    let milestoneMs;
    switch(milestone.unit) {
        case 'minutes':
            milestoneMs = milestone.time * 60 * 1000;
            break;
        case 'hours':
            milestoneMs = milestone.time * 60 * 60 * 1000;
            break;
        case 'weeks':
            milestoneMs = milestone.time * 7 * 24 * 60 * 60 * 1000;
            break;
        case 'months':
            milestoneMs = milestone.time * 30 * 24 * 60 * 60 * 1000; // Approximate
            break;
        case 'years':
            milestoneMs = milestone.time * 365 * 24 * 60 * 60 * 1000;
            break;
    }
    
    return timeDiff >= milestoneMs;
}
