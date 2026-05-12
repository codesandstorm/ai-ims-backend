using AIIMS.Application.Services;
using AIIMS.Domain.Entities;
using AIIMS.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AIIMS.Infrastructure.Services
{
    public class UserService : IUserService
    {
        private readonly AppDbContext _context;

        public UserService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<User>> GetAllUsers()
        {
            return await _context.Users
                .Include(u => u.Role)
                .OrderByDescending(u => u.CreatedAt)
                .ToListAsync();
        }

        public async Task<User> CreateUser(User user)
        {
            user.CreatedAt = DateTime.UtcNow;
            user.IsActive = true;
            await _context.Users.AddAsync(user);
            await _context.SaveChangesAsync();
            return user;
        }

        public async Task<List<Role>> GetAllRoles()
        {
            return await _context.Roles.ToListAsync();
        }

        public async Task SetUserStatus(int userId, bool isActive)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) throw new Exception("User not found");
            user.IsActive = isActive;
            await _context.SaveChangesAsync();
        }
    }
}
