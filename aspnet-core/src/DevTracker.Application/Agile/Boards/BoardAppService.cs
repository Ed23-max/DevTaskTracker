using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Agile.Boards;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Agile.Boards;

[Authorize(AgilePermissions.Boards.Default)]
public class BoardAppService :
    CrudAppService<
        Board,
        BoardDto,
        Guid,
        BoardGetListInput,
        CreateUpdateBoardDto>,
    IBoardAppService
{
    public BoardAppService(IRepository<Board, Guid> repository)
        : base(repository)
    {
        GetPolicyName = AgilePermissions.Boards.Default;
        GetListPolicyName = AgilePermissions.Boards.Default;
        CreatePolicyName = AgilePermissions.Boards.Manage;
        UpdatePolicyName = AgilePermissions.Boards.Manage;
        DeletePolicyName = AgilePermissions.Boards.Manage;
    }

    protected override async Task<IQueryable<Board>> CreateFilteredQueryAsync(BoardGetListInput input)
    {
        var query = await base.CreateFilteredQueryAsync(input);
        return query
            .WhereIf(input.ProjectId.HasValue, x => x.ProjectId == input.ProjectId!.Value)
            .WhereIf(input.Type.HasValue, x => x.Type == input.Type!.Value);
    }

    protected override Board MapToEntity(CreateUpdateBoardDto input)
    {
        var board = new Board(GuidGenerator.Create(), input.ProjectId, input.Title, input.Type)
        {
            Description = input.Description,
            OwnerId = input.OwnerId
        };
        ApplyColumns(input, board);
        return board;
    }

    protected override void MapToEntity(CreateUpdateBoardDto input, Board board)
    {
        board.SetInfo(input.Title, input.Type);
        board.Description = input.Description;
        board.OwnerId = input.OwnerId;
        board.ClearColumns();
        ApplyColumns(input, board);
    }

    private void ApplyColumns(CreateUpdateBoardDto input, Board board)
    {
        foreach (var column in input.Columns)
        {
            board.AddColumn(
                GuidGenerator.Create(),
                column.Name,
                column.MappedStatus,
                column.Order,
                column.WipLimit);
        }
    }
}
