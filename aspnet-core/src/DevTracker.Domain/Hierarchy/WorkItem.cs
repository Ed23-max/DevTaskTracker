using System;
using System.Collections.Generic;
using DevTracker.Common;
using DevTracker.Enums;
using DevTracker.Hierarchy.Events;
using Volo.Abp;

namespace DevTracker.Hierarchy;

/// <summary>
/// The unified issue/work-item aggregate. Completion is TWO-SIDED and never merged
/// into a single "done": <see cref="DeveloperComplete"/> (the builder's claim),
/// <see cref="QaVerified"/> (QA's independent confirmation) and
/// <see cref="PoSignedOff"/> (Product-Owner sign-off for production) are tracked
/// separately. The <see cref="Status"/> follows the delivery pipeline
/// (Assigned → … → InQa → QaCertified → PoReview → ReadyForProduction → Done) with an
/// explicit bug bounce-back from InQa to InDevelopment. Estimates are negotiated:
/// a builder <em>proposes</em> and the project office <em>agrees</em>, both stored.
/// </summary>
public class WorkItem : DevTrackerAggregateRoot
{
    public virtual Guid ProjectId { get; protected set; }
    public virtual Guid ModuleId { get; protected set; }
    public virtual Guid? ParentWorkItemId { get; protected set; }
    public virtual WorkItemType Type { get; protected set; }
    public virtual WorkItemStatus Status { get; protected set; }
    public virtual WorkItemPriority Priority { get; protected set; }
    public virtual WorkItemSeverity Severity { get; protected set; }
    public virtual decimal? StoryPoints { get; protected set; }

    // Actuals (time tracking) — distinct from the negotiated estimate below.
    public virtual int? OriginalEstimateMinutes { get; protected set; }
    public virtual int? RemainingEstimateMinutes { get; protected set; }
    public virtual int? TimeSpentMinutes { get; protected set; }

    // Estimate negotiation (proposed by the builder, agreed by the project office).
    public virtual int? ProposedEstimateMinutes { get; protected set; }
    public virtual Guid? ProposedBy { get; protected set; }
    public virtual DateTime? ProposedAt { get; protected set; }
    public virtual int? AgreedEstimateMinutes { get; protected set; }
    public virtual Guid? AgreedBy { get; protected set; }
    public virtual DateTime? AgreedAt { get; protected set; }

    // Two-sided completion.
    public virtual bool DeveloperComplete { get; protected set; }
    public virtual DateTime? DeveloperCompletedAt { get; protected set; }
    public virtual Guid? DeveloperCompletedBy { get; protected set; }
    public virtual bool QaVerified { get; protected set; }
    public virtual DateTime? QaVerifiedAt { get; protected set; }
    public virtual Guid? QaVerifiedBy { get; protected set; }
    public virtual bool PoSignedOff { get; protected set; }
    public virtual DateTime? PoSignedOffAt { get; protected set; }
    public virtual Guid? PoSignedOffBy { get; protected set; }

    /// <summary>Whether this item is validated for client-facing exposure. Internal by default.</summary>
    public virtual bool ClientVisible { get; protected set; }

    /// <summary>Timestamp of the last git push linked to this item (record-only).</summary>
    public virtual DateTime? LastPushedAt { get; protected set; }

    public virtual DateTime? StartDate { get; protected set; }
    public virtual DateTime? DueDate { get; protected set; }
    public virtual Guid? AssigneeId { get; protected set; }
    public virtual Guid? SprintId { get; protected set; }
    public virtual Guid? ReleaseId { get; protected set; }
    public virtual Guid? MilestoneId { get; protected set; }
    public virtual int Order { get; protected set; }
    public virtual string? ExternalCode { get; protected set; }
    public virtual string? AcceptanceCriteria { get; set; }

    protected WorkItem()
    {
    }

    public WorkItem(
        Guid id,
        Guid projectId,
        Guid moduleId,
        string title,
        WorkItemType type,
        WorkItemPriority priority = WorkItemPriority.Medium,
        WorkItemSeverity severity = WorkItemSeverity.None,
        Guid? parentWorkItemId = null,
        int order = 0)
        : base(id)
    {
        ProjectId = projectId;
        ModuleId = moduleId;
        ParentWorkItemId = parentWorkItemId;
        Type = type;
        Status = WorkItemStatus.Assigned;
        Priority = priority;
        Severity = severity;
        Order = order;
        SetTitle(title);
    }

    public void SetTitle(string title)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
    }

    public void SetPriority(WorkItemPriority priority) => Priority = priority;
    public void SetSeverity(WorkItemSeverity severity) => Severity = severity;
    public void Assign(Guid? userId) => AssigneeId = userId;
    public void SetStoryPoints(decimal? storyPoints) => StoryPoints = storyPoints;

    public void SetEstimate(int? originalEstimateMinutes, int? remainingEstimateMinutes, int? timeSpentMinutes)
    {
        GuardNonNegative(originalEstimateMinutes, nameof(originalEstimateMinutes));
        GuardNonNegative(remainingEstimateMinutes, nameof(remainingEstimateMinutes));
        GuardNonNegative(timeSpentMinutes, nameof(timeSpentMinutes));
        OriginalEstimateMinutes = originalEstimateMinutes;
        RemainingEstimateMinutes = remainingEstimateMinutes;
        TimeSpentMinutes = timeSpentMinutes;
    }

    // --- Estimate negotiation -------------------------------------------------

    /// <summary>The builder proposes an estimate (they own it because they know the effort).</summary>
    public void ProposeEstimate(int minutes, Guid userId, DateTime when)
    {
        GuardNonNegative(minutes, nameof(minutes));
        ProposedEstimateMinutes = minutes;
        ProposedBy = userId;
        ProposedAt = when;
    }

    /// <summary>The project office agrees the estimate (may differ from the proposal).</summary>
    public void AgreeEstimate(int minutes, Guid userId, DateTime when)
    {
        GuardNonNegative(minutes, nameof(minutes));
        AgreedEstimateMinutes = minutes;
        AgreedBy = userId;
        AgreedAt = when;
    }

    // --- Two-sided completion -------------------------------------------------

    public void MarkDeveloperComplete(Guid userId, DateTime when)
    {
        DeveloperComplete = true;
        DeveloperCompletedAt = when;
        DeveloperCompletedBy = userId;
    }

    public void ClearDeveloperComplete()
    {
        DeveloperComplete = false;
        DeveloperCompletedAt = null;
        DeveloperCompletedBy = null;
    }

    public void QaVerify(Guid userId, DateTime when)
    {
        QaVerified = true;
        QaVerifiedAt = when;
        QaVerifiedBy = userId;
    }

    /// <summary>QA rejects (bug): clears verification + developer-complete so the builder must redo.</summary>
    public void QaReject(Guid userId, DateTime when)
    {
        QaVerified = false;
        QaVerifiedAt = when;
        QaVerifiedBy = userId;
        ClearDeveloperComplete();
    }

    public void PoSignOff(Guid userId, DateTime when)
    {
        PoSignedOff = true;
        PoSignedOffAt = when;
        PoSignedOffBy = userId;
    }

    /// <summary>
    /// Reconciles the two-sided completion markers with the current pipeline <see cref="Status"/>
    /// so the two can never disagree — a Done item can't show as "only developed". Status is the
    /// source of truth: reaching a milestone implies the prior gates are satisfied, and moving back
    /// for rework clears them (mirroring <see cref="QaReject"/>). Only flips the audit stamp when a
    /// marker actually changes, preserving the original who/when for markers set by the dedicated
    /// actions (<see cref="MarkDeveloperComplete"/>/<see cref="QaVerify"/>/<see cref="PoSignOff"/>).
    /// </summary>
    public void SyncCompletionToStatus(Guid actorId, DateTime when)
    {
        var developed = Status >= WorkItemStatus.ReadyForTesting;
        var verified = Status >= WorkItemStatus.QaCertified;
        var signedOff = Status >= WorkItemStatus.ReadyForProduction;

        if (developed != DeveloperComplete)
        {
            DeveloperComplete = developed;
            DeveloperCompletedAt = developed ? when : null;
            DeveloperCompletedBy = developed ? actorId : null;
        }

        if (verified != QaVerified)
        {
            QaVerified = verified;
            QaVerifiedAt = verified ? when : null;
            QaVerifiedBy = verified ? actorId : null;
        }

        if (signedOff != PoSignedOff)
        {
            PoSignedOff = signedOff;
            PoSignedOffAt = signedOff ? when : null;
            PoSignedOffBy = signedOff ? actorId : null;
        }
    }

    public void SetClientVisible(bool visible) => ClientVisible = visible;

    public void RecordPush(DateTime when) => LastPushedAt = when;

    // --- Status workflow ------------------------------------------------------

    /// <summary>
    /// Explicit allowed status transitions for the delivery pipeline. Forward one step,
    /// with rework paths back to InDevelopment and one-step-back corrections. The bug
    /// bounce (InQa → InDevelopment) is included here; the application layer additionally
    /// requires the QA-reject permission + a feedback note for that path.
    /// </summary>
    private static readonly HashSet<(WorkItemStatus From, WorkItemStatus To)> AllowedTransitions = new()
    {
        (WorkItemStatus.Assigned, WorkItemStatus.Pending),
        (WorkItemStatus.Assigned, WorkItemStatus.InDevelopment),
        (WorkItemStatus.Pending, WorkItemStatus.Assigned),
        (WorkItemStatus.Pending, WorkItemStatus.InDevelopment),
        (WorkItemStatus.InDevelopment, WorkItemStatus.Pending),
        (WorkItemStatus.InDevelopment, WorkItemStatus.ReadyForTesting),
        (WorkItemStatus.ReadyForTesting, WorkItemStatus.InDevelopment),
        (WorkItemStatus.ReadyForTesting, WorkItemStatus.InQa),
        (WorkItemStatus.InQa, WorkItemStatus.InDevelopment),
        (WorkItemStatus.InQa, WorkItemStatus.QaCertified),
        (WorkItemStatus.QaCertified, WorkItemStatus.InDevelopment),
        (WorkItemStatus.QaCertified, WorkItemStatus.PoReview),
        (WorkItemStatus.PoReview, WorkItemStatus.InDevelopment),
        (WorkItemStatus.PoReview, WorkItemStatus.ReadyForProduction),
        (WorkItemStatus.ReadyForProduction, WorkItemStatus.PoReview),
        (WorkItemStatus.ReadyForProduction, WorkItemStatus.Done),
        (WorkItemStatus.Done, WorkItemStatus.PoReview),
        (WorkItemStatus.Done, WorkItemStatus.InDevelopment),
    };

    public static bool IsTransitionAllowed(WorkItemStatus from, WorkItemStatus to)
        => from == to || AllowedTransitions.Contains((from, to));

    /// <summary>
    /// Moves the work item to <paramref name="target"/> if the transition is allowed by
    /// the delivery pipeline, raising <see cref="WorkItemStatusChangedEvent"/> on change.
    /// The application layer enforces the per-transition permission before calling this.
    /// </summary>
    public void ChangeStatus(WorkItemStatus target)
    {
        if (target == Status)
        {
            return;
        }

        if (!IsTransitionAllowed(Status, target))
        {
            throw new BusinessException(HierarchyErrorCodes.InvalidWorkItemStatusTransition)
                .WithData("from", Status.ToString())
                .WithData("to", target.ToString());
        }

        var previous = Status;
        Status = target;
        AddLocalEvent(new WorkItemStatusChangedEvent(Id, ProjectId, previous, target));
    }

    private static void GuardNonNegative(int? value, string paramName)
    {
        if (value.HasValue && value.Value < 0)
        {
            throw new BusinessException(HierarchyErrorCodes.EstimateMustBeNonNegative)
                .WithData("field", paramName);
        }
    }
}
