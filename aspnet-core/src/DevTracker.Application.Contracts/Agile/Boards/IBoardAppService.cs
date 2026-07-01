using System;
using Volo.Abp.Application.Services;

namespace DevTracker.Agile.Boards;

public interface IBoardAppService :
    ICrudAppService<
        BoardDto,
        Guid,
        BoardGetListInput,
        CreateUpdateBoardDto>
{
}
