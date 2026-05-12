using AIIMS.Domain.Entities;

namespace AIIMS.Application.Services
{
    public interface IUserService
    {
        Task<List<User>> GetAllUsers();
        Task<User> CreateUser(User user);
        Task<List<Role>> GetAllRoles();
        Task SetUserStatus(int userId, bool isActive);
    }
}
