import sys
import pygame


WIDTH = 800
HEIGHT = 500
FPS = 60

PADDLE_WIDTH = 12
PADDLE_HEIGHT = 90
PADDLE_SPEED = 6

BALL_SIZE = 14
BALL_SPEED_X = 5
BALL_SPEED_Y = 5

WHITE = (240, 240, 240)
BLACK = (15, 15, 15)


def reset_ball():
    direction = 1 if pygame.time.get_ticks() % 2 == 0 else -1
    return pygame.Rect(
        WIDTH // 2 - BALL_SIZE // 2,
        HEIGHT // 2 - BALL_SIZE // 2,
        BALL_SIZE,
        BALL_SIZE,
    ), BALL_SPEED_X * direction, BALL_SPEED_Y


def main():
    pygame.init()
    screen = pygame.display.set_mode((WIDTH, HEIGHT))
    pygame.display.set_caption("Minimal Pong")
    clock = pygame.time.Clock()
    font = pygame.font.SysFont(None, 48)

    left_paddle = pygame.Rect(30, HEIGHT // 2 - PADDLE_HEIGHT // 2, PADDLE_WIDTH, PADDLE_HEIGHT)
    right_paddle = pygame.Rect(
        WIDTH - 30 - PADDLE_WIDTH,
        HEIGHT // 2 - PADDLE_HEIGHT // 2,
        PADDLE_WIDTH,
        PADDLE_HEIGHT,
    )
    ball, ball_speed_x, ball_speed_y = reset_ball()

    left_score = 0
    right_score = 0

    running = True
    while running:
        clock.tick(FPS)

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False

        keys = pygame.key.get_pressed()
        if keys[pygame.K_w] and left_paddle.top > 0:
            left_paddle.y -= PADDLE_SPEED
        if keys[pygame.K_s] and left_paddle.bottom < HEIGHT:
            left_paddle.y += PADDLE_SPEED
        if keys[pygame.K_UP] and right_paddle.top > 0:
            right_paddle.y -= PADDLE_SPEED
        if keys[pygame.K_DOWN] and right_paddle.bottom < HEIGHT:
            right_paddle.y += PADDLE_SPEED

        ball.x += ball_speed_x
        ball.y += ball_speed_y

        if ball.top <= 0 or ball.bottom >= HEIGHT:
            ball_speed_y *= -1

        if ball.colliderect(left_paddle) and ball_speed_x < 0:
            ball.left = left_paddle.right
            ball_speed_x *= -1
        if ball.colliderect(right_paddle) and ball_speed_x > 0:
            ball.right = right_paddle.left
            ball_speed_x *= -1

        if ball.left <= 0:
            right_score += 1
            ball, ball_speed_x, ball_speed_y = reset_ball()
        if ball.right >= WIDTH:
            left_score += 1
            ball, ball_speed_x, ball_speed_y = reset_ball()

        screen.fill(BLACK)
        pygame.draw.rect(screen, WHITE, left_paddle)
        pygame.draw.rect(screen, WHITE, right_paddle)
        pygame.draw.ellipse(screen, WHITE, ball)
        pygame.draw.aaline(screen, WHITE, (WIDTH // 2, 0), (WIDTH // 2, HEIGHT))

        score_text = font.render(f"{left_score}    {right_score}", True, WHITE)
        screen.blit(score_text, (WIDTH // 2 - score_text.get_width() // 2, 20))

        pygame.display.flip()

    pygame.quit()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
