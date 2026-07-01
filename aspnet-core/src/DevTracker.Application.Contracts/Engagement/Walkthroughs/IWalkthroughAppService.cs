using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace DevTracker.Engagement.Walkthroughs;

/// <summary>
/// CRUD for weekly per-builder walkthrough sessions, plus recording and reading the notes/outcomes
/// accumulated against each. List results are filterable by builder and/or project.
/// </summary>
public interface IWalkthroughAppService :
    ICrudAppService<
        WalkthroughDto,
        Guid,
        GetWalkthroughListInput,
        CreateUpdateWalkthroughDto>
{
    /// <summary>Records a held session (notes + optional outcome) against a walkthrough.</summary>
    Task<WalkthroughDto> AddNoteAsync(Guid walkthroughId, AddWalkthroughNoteDto input);

    /// <summary>Returns the recorded session notes for a walkthrough, most recent session first.</summary>
    Task<List<WalkthroughNoteDto>> GetNotesAsync(Guid id);
}
