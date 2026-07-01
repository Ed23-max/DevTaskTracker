using System;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Git;

public class CommitDto : EntityDto<Guid>
{
    public string Sha { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string AuthorName { get; set; } = string.Empty;
    public string? AuthorEmail { get; set; }
    public string? Repository { get; set; }
    public string? Branch { get; set; }
    public DateTime CommittedAt { get; set; }
    public Guid? WorkItemId { get; set; }
    public Guid? ProjectId { get; set; }
    public DateTime CreationTime { get; set; }
}

/// <summary>Filter for the commit list. All filters are optional and combine with AND.</summary>
public class GetCommitListInput : PagedAndSortedResultRequestDto
{
    public Guid? WorkItemId { get; set; }
    public Guid? ProjectId { get; set; }
    public string? AuthorEmail { get; set; }
}

/// <summary>Filter for the per-developer activity feed (recent commits by one author).</summary>
public class GetDeveloperFeedInput : PagedAndSortedResultRequestDto
{
    /// <summary>Author email to scope the feed to. When empty, returns recent commits across all authors.</summary>
    public string? AuthorEmail { get; set; }

    public Guid? ProjectId { get; set; }
}
